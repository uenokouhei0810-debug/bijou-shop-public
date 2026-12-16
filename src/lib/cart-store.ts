/*
 * カートの保存と読み出し（ブラウザ専用。クライアントコンポーネントからだけ import する）
 *
 * localStorage に「商品 ID と数量」だけを保存する。価格や商品名は保存しない。
 * React からは useCart() で読み、addToCart() などで書き換える。
 * 別のタブで変更されたときも storage イベントで追従する。
 */

import { useSyncExternalStore } from "react";
import {
  MAX_QUANTITY_PER_ITEM,
  sanitizeCartLines,
  type CartLine,
} from "@/lib/cart";

const STORAGE_KEY = "bijou:cart:v1";
const EMPTY: CartLine[] = [];

const listeners = new Set<() => void>();

/** localStorage が使えない環境（プライベートブラウズ等）では、このタブの中だけで保持する */
let useMemory = false;
let memoryRaw: string | null = null;

/** 前回読んだ値（同じ内容なら同じ配列を返し、無駄な再描画を防ぐ） */
let cachedRaw: string | null | undefined;
let cachedLines: CartLine[] = EMPTY;

function readRaw(): string | null {
  if (useMemory) return memoryRaw;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    useMemory = true;
    return memoryRaw;
  }
}

function parse(raw: string | null): CartLine[] {
  if (!raw) return EMPTY;
  try {
    return sanitizeCartLines(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CartLine[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedLines = parse(raw);
  }
  return cachedLines;
}

function getServerSnapshot(): CartLine[] {
  return EMPTY;
}

function emit() {
  for (const listener of listeners) listener();
}

function write(lines: CartLine[]) {
  const raw = JSON.stringify(sanitizeCartLines(lines));
  memoryRaw = raw;
  if (!useMemory) {
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      useMemory = true;
    }
  }
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key === null || event.key === STORAGE_KEY) emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** カートの中身（商品 ID と数量）。サーバー描画と初回の描画では空 */
export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};

/** ブラウザ側で描画しているか（localStorage を読める状態か） */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * 商品をカートに入れる（すでにあれば数量を足す。上限を超える分は入れない）
 * 実際に入った数量を返す。
 */
export function addToCart(productId: string, quantity = 1): number {
  const lines = getSnapshot();
  const current = lines.find((line) => line.productId === productId);
  const before = current?.quantity ?? 0;
  const after = Math.min(before + quantity, MAX_QUANTITY_PER_ITEM);
  if (current) {
    write(
      lines.map((line) =>
        line.productId === productId ? { ...line, quantity: after } : line,
      ),
    );
  } else {
    write([...lines, { productId, quantity: after }]);
  }
  return after - before;
}

/** 数量を変える（0 以下なら取り除く） */
export function setQuantity(productId: string, quantity: number): void {
  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }
  write(
    getSnapshot().map((line) =>
      line.productId === productId ? { ...line, quantity } : line,
    ),
  );
}

/** 商品をカートから取り除く */
export function removeFromCart(productId: string): void {
  write(getSnapshot().filter((line) => line.productId !== productId));
}

/** カートを空にする（決済完了後に使う） */
export function clearCart(): void {
  write(EMPTY);
}
