"use client";

import Link from "next/link";
import { useState } from "react";
import { MAX_QUANTITY_PER_ITEM } from "@/lib/cart";
import { addToCart, useCart } from "@/lib/cart-store";
import { buttonStyles } from "./ButtonLink";
import { CartIcon } from "./icons";

/**
 * 「カートに入れる」ボタン（商品詳細ページ）
 * カートには商品 ID と数量だけを入れる。価格の決まっていない商品には使わない。
 */
export function AddToCartButton({ productId }: { productId: string }) {
  const lines = useCart();
  const inCart = lines.find((line) => line.productId === productId)?.quantity ?? 0;
  const [message, setMessage] = useState<string | null>(null);
  // 押した回数（結果のメッセージを押すたびにふわっと出し直すためだけに使う）
  const [presses, setPresses] = useState(0);

  const atLimit = inCart >= MAX_QUANTITY_PER_ITEM;

  const handleClick = () => {
    const added = addToCart(productId, 1);
    setMessage(
      added > 0
        ? "カートに入れました。"
        : `1 回のご注文でお求めいただけるのは ${MAX_QUANTITY_PER_ITEM} 点までです。`,
    );
    setPresses((current) => current + 1);
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={atLimit}
        // 押せる間だけ、パソコンのカーソルに少し吸い寄せられる（CustomCursor）
        data-cursor={atLimit ? undefined : "magnet"}
        className={`${buttonStyles.base} w-full ${
          atLimit ? "cursor-not-allowed bg-sand text-ink" : buttonStyles.primary
        }`}
      >
        <CartIcon className="size-5" />
        カートに入れる
      </button>

      {/* 結果は読み上げにも伝える */}
      <p
        role="status"
        className="mt-3 min-h-6 text-center text-sm text-ink-soft"
      >
        {message !== null ? (
          // 押すたびに作り直して、メッセージをふわっと出す
          <span key={presses} className="motion-safe:animate-message-in">
            {message}
          </span>
        ) : atLimit ? (
          `1 回のご注文でお求めいただけるのは ${MAX_QUANTITY_PER_ITEM} 点までです。`
        ) : null}
        {inCart > 0 ? (
          <>
            {" "}
            <Link
              href="/cart"
              className="text-clay underline underline-offset-4"
            >
              カートを見る（{inCart} 点）
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
