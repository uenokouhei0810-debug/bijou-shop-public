/*
 * カートの共通ルール（ブラウザとサーバーの両方で使う）
 *
 * カートに保存するのは「商品 ID と数量」だけ。価格や商品名は保存せず、
 * 表示のたびに src/data/products.ts から引く。
 * 決済の金額はサーバー側（src/lib/checkout.ts）で必ず計算し直す。
 */

import { findProduct, type Product } from "@/data/products";

/** カートの 1 行（商品 ID と数量だけ） */
export type CartLine = {
  productId: string;
  quantity: number;
};

/** カートの 1 行に商品データを結び付けたもの（表示用） */
export type CartItem = {
  product: Product & { price: number };
  quantity: number;
};

/**
 * 1 商品あたりの最大数量
 * ハンドメイドで在庫が少ないため控えめにしている。在庫管理を入れるときに見直す。
 */
export const MAX_QUANTITY_PER_ITEM = 10;

/** カートに入れられる商品の種類の上限（不正に大きな注文を防ぐため） */
export const MAX_CART_LINES = 20;

/**
 * 商品が購入できる状態か（存在し、価格が決まっていて、売り切れでない）
 * 売り切れの商品はカートの読み込み時にも取り除かれ、決済 API でも拒否される
 */
export function isPurchasable(
  product: Product | undefined,
): product is Product & { price: number } {
  return product !== undefined && product.price !== null && !product.soldOut;
}

/** 数量として正しい値か（1 以上・上限以下の整数） */
export function isValidQuantity(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= MAX_QUANTITY_PER_ITEM
  );
}

/**
 * localStorage から読んだ値をカートの形に整える（ブラウザ側で使う）
 * 形の崩れた行・購入できない商品は取り除き、数量は上限に収める。
 * 同じ商品が複数行あれば 1 行にまとめる。
 */
export function sanitizeCartLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const merged = new Map<string, number>();
  for (const entry of value) {
    if (typeof entry !== "object" || entry === null) continue;
    const { productId, quantity } = entry as Record<string, unknown>;
    if (typeof productId !== "string") continue;
    if (!isPurchasable(findProduct(productId))) continue;
    if (typeof quantity !== "number" || !Number.isFinite(quantity)) continue;
    const total = (merged.get(productId) ?? 0) + Math.floor(quantity);
    merged.set(productId, Math.min(total, MAX_QUANTITY_PER_ITEM));
  }
  return [...merged]
    .filter(([, quantity]) => quantity >= 1)
    .slice(0, MAX_CART_LINES)
    .map(([productId, quantity]) => ({ productId, quantity }));
}

/** カートの行に商品データを結び付ける（購入できない商品は除く） */
export function toCartItems(lines: CartLine[]): CartItem[] {
  return lines.flatMap((line) => {
    const product = findProduct(line.productId);
    return isPurchasable(product)
      ? [{ product, quantity: line.quantity }]
      : [];
  });
}

/** 小計（税込・円）。表示用。決済の金額はサーバー側で計算し直す */
export function subtotalOf(items: CartItem[]): number {
  return items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
}
