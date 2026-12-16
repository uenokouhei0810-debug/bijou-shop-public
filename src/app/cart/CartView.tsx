"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ButtonLink, buttonStyles } from "@/components/ButtonLink";
import { CartIcon } from "@/components/icons";
import {
  MAX_QUANTITY_PER_ITEM,
  subtotalOf,
  toCartItems,
  type CartItem,
} from "@/lib/cart";
import {
  removeFromCart,
  setQuantity,
  useCart,
  useIsClient,
} from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { SHIPPING_FEE, SHIPPING_LABEL } from "@/lib/shipping";

const quantityOptions = Array.from(
  { length: MAX_QUANTITY_PER_ITEM },
  (_, index) => index + 1,
);

/** カートの中身（数量の変更・削除・小計・購入手続きへ） */
export function CartView() {
  const isClient = useIsClient();
  const lines = useCart();
  const items = toCartItems(lines);

  // localStorage を読む前（サーバー描画・初回描画）は、空と誤解させないよう控えめな表示にする
  if (!isClient) {
    return (
      <p className="py-16 text-center text-sm text-ink-soft">
        カートを読み込んでいます…
      </p>
    );
  }

  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="mx-auto grid max-w-page gap-10 lg:grid-cols-3 lg:gap-12">
      <ul className="border-t border-sand lg:col-span-2">
        {items.map((item) => (
          <CartRow key={item.product.id} item={item} />
        ))}
      </ul>
      <CartSummary items={items} />
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="mx-auto max-w-prose rounded-card border border-sand bg-paper px-6 py-14 text-center shadow-soft">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-beige text-ink-soft">
        <CartIcon className="size-7" />
      </span>
      <p className="mt-6 font-medium">カートに商品は入っていません</p>
      <div className="mt-8">
        <ButtonLink href="/products" arrow>
          商品を見る
        </ButtonLink>
      </div>
    </div>
  );
}

function CartRow({ item }: { item: CartItem }) {
  const { product, quantity } = item;
  const selectId = useId();

  return (
    <li className="flex gap-4 border-b border-sand py-6 md:gap-6">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-4/5 w-24 shrink-0 overflow-hidden rounded-card bg-beige shadow-soft md:w-28"
      >
        <Image
          src={product.image.src}
          alt={product.name}
          fill
          sizes="112px"
          className="object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-3">
        <div>
          <Link
            href={`/products/${product.id}`}
            className="text-sm leading-relaxed font-medium underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
          <p className="mt-1 text-sm text-ink-soft">
            {formatPrice(product.price)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor={selectId} className="text-sm">
            数量
          </label>
          <select
            id={selectId}
            value={quantity}
            onChange={(event) =>
              setQuantity(product.id, Number(event.target.value))
            }
            className="min-h-tap rounded-full border border-sand bg-paper px-4 text-sm"
          >
            {quantityOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => removeFromCart(product.id)}
            className="inline-flex min-h-tap items-center text-sm text-clay underline underline-offset-4"
          >
            削除<span className="sr-only">（{product.name}）</span>
          </button>
        </div>

        <p className="text-sm md:text-right">
          小計 {formatPrice(product.price * quantity)}
        </p>
      </div>
    </li>
  );
}

function CartSummary({ items }: { items: CartItem[] }) {
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [error, setError] = useState<string | null>(null);

  // 決済画面からブラウザの「戻る」で戻ったとき、ボタンが押せないままにならないようにする
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setStatus("idle");
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const subtotal = subtotalOf(items);
  const total = subtotal + (SHIPPING_FEE ?? 0);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = async () => {
    setStatus("loading");
    setError(null);
    try {
      // 送るのは商品 ID と数量だけ。金額はサーバー側で計算し直す
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      const url =
        typeof data === "object" && data !== null && "url" in data
          ? (data as { url: unknown }).url
          : null;
      if (response.ok && typeof url === "string") {
        // Stripe の決済画面へ移動する（カード情報はこのサイトでは扱わない）
        window.location.assign(url);
        return;
      }
      const message =
        typeof data === "object" && data !== null && "error" in data
          ? (data as { error: unknown }).error
          : null;
      setError(
        typeof message === "string"
          ? message
          : "決済画面を開けませんでした。恐れ入りますが、時間をおいて再度お試しください。",
      );
    } catch {
      setError(
        "通信に失敗しました。インターネットの接続を確認して、もう一度お試しください。",
      );
    }
    setStatus("idle");
  };

  return (
    <section
      aria-labelledby="cart-summary-title"
      className="h-fit rounded-card border border-sand bg-paper p-6 shadow-soft"
    >
      <h2 id="cart-summary-title" className="text-sm font-medium">
        ご注文内容
      </h2>
      <dl className="mt-4 text-sm">
        <div className="flex justify-between gap-4 py-2">
          <dt>商品の小計（{count} 点）</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        {SHIPPING_FEE !== null ? (
          <div className="flex justify-between gap-4 py-2">
            <dt>{SHIPPING_LABEL}</dt>
            <dd>{formatPrice(SHIPPING_FEE)}</dd>
          </div>
        ) : null}
        <div className="mt-2 flex justify-between gap-4 border-t border-sand pt-4 text-base font-medium">
          <dt>合計</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={handleCheckout}
        disabled={status === "loading"}
        // 押せる間だけ、パソコンのカーソルに少し吸い寄せられる（CustomCursor）
        data-cursor={status === "loading" ? undefined : "magnet"}
        className={`${buttonStyles.base} mt-6 w-full ${
          status === "loading"
            ? "cursor-wait bg-sand text-ink"
            : buttonStyles.primary
        }`}
      >
        {status === "loading" ? "決済画面へ移動しています…" : "ご購入手続きへ"}
      </button>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-clay">
          {error}
        </p>
      ) : null}

      <p className="mt-4 text-xs text-ink-soft">
        お支払いは Stripe の決済画面で行います。カード情報は当店では扱いません。
      </p>
    </section>
  );
}
