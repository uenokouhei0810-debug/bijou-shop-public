/*
 * 決済（Stripe Checkout）のサーバー側の処理
 *
 * ブラウザから受け取るのは「商品 ID と数量」だけ。
 * 価格・商品名は必ず src/data/products.ts から引き直し、送られてきた金額は一切使わない。
 */
import "server-only";
import type Stripe from "stripe";
import { findProduct, type Product } from "@/data/products";
import {
  MAX_CART_LINES,
  isPurchasable,
  isValidQuantity,
  type CartLine,
} from "@/lib/cart";
import { SHIPPING_FEE, SHIPPING_LABEL } from "@/lib/shipping";

/** 検証済みの注文の 1 行 */
export type OrderLine = {
  product: Product & { price: number };
  quantity: number;
};

/** 検証の結果（失敗時はお客さま向けの文言を返す） */
export type ParseResult =
  | { ok: true; lines: OrderLine[] }
  | { ok: false; message: string };

/**
 * リクエストの中身を検証し、注文の行に変換する
 * 期待する形: { items: [{ productId: string, quantity: number }, ...] }
 * 存在しない ID・価格未定の商品・不正な数量は受け付けない。
 */
export function parseCheckoutRequest(body: unknown): ParseResult {
  if (typeof body !== "object" || body === null) {
    return { ok: false, message: "ご注文内容を読み取れませんでした。" };
  }
  const items = (body as Record<string, unknown>).items;
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, message: "カートに商品が入っていません。" };
  }
  if (items.length > MAX_CART_LINES) {
    return { ok: false, message: "一度にご注文いただける商品の種類を超えています。" };
  }

  const seen = new Set<string>();
  const lines: OrderLine[] = [];
  for (const item of items) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, message: "ご注文内容を読み取れませんでした。" };
    }
    const { productId, quantity } = item as Record<string, unknown>;
    if (typeof productId !== "string") {
      return { ok: false, message: "ご注文内容を読み取れませんでした。" };
    }
    const product = findProduct(productId);
    if (!product) {
      return {
        ok: false,
        message: "お取り扱いのない商品がカートに含まれています。カートをご確認ください。",
      };
    }
    if (product.soldOut) {
      return {
        ok: false,
        message: `「${product.name}」は売り切れのため、ご購入いただけません。お手数ですが、カートから外してください。`,
      };
    }
    if (!isPurchasable(product)) {
      return {
        ok: false,
        message: `「${product.name}」は価格が決まっていないため、まだご購入いただけません。`,
      };
    }
    if (!isValidQuantity(quantity)) {
      return { ok: false, message: "数量が正しくありません。カートをご確認ください。" };
    }
    if (seen.has(productId)) {
      return { ok: false, message: "ご注文内容を読み取れませんでした。" };
    }
    seen.add(productId);
    lines.push({ product, quantity });
  }
  return { ok: true, lines };
}

/**
 * 注文内容をメタデータ用の短い文字列にする（例: "medaille-necklace-gold:1,ruby-hematite-ear-cuff:2"）
 * Stripe 側に「何が何個売れたか」を ID で残すため（Stripe のメタデータは 1 項目 500 文字まで）。
 */
export function encodeOrderItems(lines: CartLine[]): string {
  return lines.map((line) => `${line.productId}:${line.quantity}`).join(",");
}

/** Stripe Checkout Session の作成パラメーターを組み立てる */
export function buildSessionParams(
  lines: OrderLine[],
  origin: string,
): Stripe.Checkout.SessionCreateParams {
  const items = encodeOrderItems(
    lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
  );
  // 商品画像は Stripe から取得できる公開 URL のときだけ渡す（localhost では渡さない）
  const canShareImages = origin.startsWith("https://");

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    locale: "ja",
    line_items: lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        // 日本円はゼロ小数通貨なので、円の整数をそのまま渡す（100 倍しない）
        currency: "jpy",
        unit_amount: line.product.price,
        product_data: {
          name: line.product.name,
          ...(canShareImages
            ? { images: [new URL(line.product.image.src, origin).toString()] }
            : {}),
          metadata: { product_id: line.product.id },
        },
      },
    })),
    // 配送先は日本国内のみ
    shipping_address_collection: { allowed_countries: ["JP"] },
    phone_number_collection: { enabled: true },
    success_url: `${origin}/order/complete?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
    // 注文の記録は Stripe を正とする（DB は未導入）。Session と PaymentIntent の両方に残す
    metadata: { items },
    payment_intent_data: { metadata: { items } },
  };

  // 送料（src/lib/shipping.ts）。未設定（null）のあいだは送料の行を出さない
  if (SHIPPING_FEE !== null) {
    params.shipping_options = [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: SHIPPING_LABEL,
          fixed_amount: { amount: SHIPPING_FEE, currency: "jpy" },
        },
      },
    ];
  }

  return params;
}

/** Checkout Session の ID として妥当な文字列か（URL から受け取った値の確認用） */
export function isCheckoutSessionId(value: unknown): value is string {
  return typeof value === "string" && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(value);
}
