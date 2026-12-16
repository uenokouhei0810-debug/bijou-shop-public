"use client";

import { useState } from "react";
import { useCart, useIsClient } from "@/lib/cart-store";

/**
 * ヘッダーのカートアイコンに重ねる点数のしるし
 * 空のときは何も出さない。読み上げ用に点数を文章でも添える。
 * 点数が増えたときだけ軽く弾む（ページを開いた直後に保存済みの点数を読んだときは弾ませない）。
 */
export function CartCount() {
  const count = useCart().reduce((sum, line) => sum + line.quantity, 0);
  const isClient = useIsClient();

  // 前回の描画で見た点数と、それがブラウザで読んだ値だったか（見た目の動きにだけ使う）
  const [seen, setSeen] = useState({ count, ready: isClient });
  const [bumps, setBumps] = useState(0);
  if (seen.count !== count || seen.ready !== isClient) {
    if (seen.ready && isClient && count > seen.count) {
      setBumps((current) => current + 1);
    }
    setSeen({ count, ready: isClient });
  }

  if (count === 0) return null;
  return (
    <>
      <span
        // 増えるたびに作り直して、弾む動きを最初から再生する
        key={bumps}
        aria-hidden="true"
        className={`absolute top-1 right-0 flex min-w-5 items-center justify-center rounded-full bg-clay px-1 text-xs leading-5 text-kinari ${
          bumps > 0 ? "motion-safe:animate-badge-pop" : ""
        }`}
      >
        {count > 99 ? "99+" : count}
      </span>
      <span className="sr-only">（{count} 点）</span>
    </>
  );
}
