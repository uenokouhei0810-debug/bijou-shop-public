"use client";

import { useEffect } from "react";

/** 出現の動きを付ける要素（サーバーコンポーネントが data-reveal を付ける） */
const TARGET = "[data-reveal]";
/** 同時に画面へ入った要素をずらす段数の上限（globals.css の data-reveal-order と合わせる） */
const MAX_ORDER = 6;

/**
 * スクロールで画面に入ったときの出現を受け持つ（root layout に 1 つだけ置く）
 *
 * - 隠すのは「JS が動いた時点で画面より下にある要素」だけ。画面内・画面より上の要素には触らない。
 *   SSR の HTML はそのまま見えるので、JS が遅い・動かない環境でも何も消えない。
 * - 状態は React の props にない data-reveal-state / data-reveal-order で持つ（className などは触らない）。
 * - IntersectionObserver で画面に入ったら表示する。一度出たらそのまま（逆再生しない）。
 * - ページ移動で増えた要素は MutationObserver で拾う。
 * - 動きを減らす設定では何もしない。
 */
export function RevealObserver() {
  useEffect(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      typeof MutationObserver === "undefined"
    ) {
      return;
    }
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      return;
    }

    const show = (element: HTMLElement, order: number) => {
      if (order > 0) {
        element.dataset.revealOrder = String(Math.min(order, MAX_ORDER));
      }
      element.dataset.revealState = "shown";
    };

    const io = new IntersectionObserver(
      (entries) => {
        // 同時に入ったものは、上から・左から順に少しずつずらして出す
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          );
        entering.forEach((entry, index) => {
          io.unobserve(entry.target);
          if (entry.target instanceof HTMLElement) show(entry.target, index);
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    /** 画面より下にある要素だけを出現待ちにする */
    const prepare = (element: HTMLElement) => {
      const state = element.dataset.revealState;
      if (state === "shown") return;
      if (state === "pending") {
        io.observe(element);
        return;
      }
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.dataset.revealState = "pending";
      io.observe(element);
    };

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(TARGET)) prepare(root);
      root.querySelectorAll<HTMLElement>(TARGET).forEach(prepare);
    };

    scan(document);

    // ページ移動で増えた要素は、移動先のスクロール位置が決まってから（次の次の描画で）判定する
    let added: HTMLElement[] = [];
    let frame = 0;
    const flush = () => {
      frame = 0;
      const nodes = added;
      added = [];
      for (const node of nodes) {
        if (node.isConnected) scan(node);
      }
    };
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) added.push(node);
        });
        // 取り除かれた要素は監視をやめる
        record.removedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.matches(TARGET)) io.unobserve(node);
          node.querySelectorAll(TARGET).forEach((element) => io.unobserve(element));
        });
      }
      if (added.length > 0 && frame === 0) {
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(flush);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // キーボードで出現待ちの要素の中にフォーカスが来たら、待たずに見せる
    const onFocusIn = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const pending = event.target.closest<HTMLElement>(
        '[data-reveal][data-reveal-state="pending"]',
      );
      if (pending) {
        io.unobserve(pending);
        show(pending, 0);
      }
    };
    document.addEventListener("focusin", onFocusIn);

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return null;
}
