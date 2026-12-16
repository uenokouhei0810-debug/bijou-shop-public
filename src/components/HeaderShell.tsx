"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** これより小さいスクロール量は、指のぶれとして無視する（px） */
const SCROLL_THRESHOLD = 6;

/**
 * ヘッダーの入れ物（動きだけを受け持つ。中身は Header（サーバーコンポーネント）が渡す）
 *
 * - 下へスクロールしている間は上へ隠し、上へスクロールしたら戻す。ページの上部では常に見せる。
 * - スマートフォンのメニューを開いている間（aria-expanded="true" のボタンがある間）は隠さない。
 * - キーボードでヘッダーの中にフォーカスが来たら見せる。
 * - 動きを減らす設定では隠さない。
 * - ページ移動（View Transition）の間は動かさず、上に固定して見せる（globals.css の site-header）。
 */
export function HeaderShell({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const header = ref.current;
      if (!header) return;
      const y = window.scrollY;
      const menuOpen = header.querySelector('[aria-expanded="true"]') !== null;
      if (reduceMotion.matches || menuOpen || y <= header.offsetHeight) {
        setHidden(false);
        lastY = y;
        return;
      }
      const delta = y - lastY;
      if (Math.abs(delta) < SCROLL_THRESHOLD) return;
      setHidden(delta > 0);
      lastY = y;
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      ref={ref}
      data-header=""
      data-hidden={hidden ? "" : undefined}
      onFocus={() => setHidden(false)}
      style={{ viewTransitionName: "site-header" }}
      className={`${className} transition-transform duration-700 ease-reveal data-hidden:-translate-y-full`}
    >
      {children}
    </header>
  );
}
