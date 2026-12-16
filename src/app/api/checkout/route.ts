/*
 * Stripe Checkout Session を作成する API
 *
 * POST /api/checkout
 * 受け取る: { items: [{ productId, quantity }] }（価格や商品名は受け取らない）
 * 返す    : 成功 { url }（Stripe のホスト画面の URL） / 失敗 { error }（お客さま向けの日本語）
 */
import type { NextRequest } from "next/server";
import { buildSessionParams, parseCheckoutRequest } from "@/lib/checkout";
import {
  PAYMENT_UNAVAILABLE_MESSAGE,
  StripeConfigError,
  getStripe,
  logPaymentError,
} from "@/lib/stripe";

/** 戻り先（決済完了・キャンセル）の URL の起点 */
function siteOrigin(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      console.error("[checkout] NEXT_PUBLIC_SITE_URL の形式が正しくありません");
    }
  }
  return request.nextUrl.origin;
}

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("ご注文内容を読み取れませんでした。", 400);
  }

  const parsed = parseCheckoutRequest(body);
  if (!parsed.ok) {
    return errorResponse(parsed.message, 400);
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create(
      buildSessionParams(parsed.lines, siteOrigin(request)),
    );
    if (!session.url) {
      throw new Error("Checkout Session の URL が返されませんでした");
    }
    return Response.json({ url: session.url });
  } catch (error) {
    logPaymentError("checkout", error);
    if (error instanceof StripeConfigError) {
      return errorResponse(PAYMENT_UNAVAILABLE_MESSAGE, 503);
    }
    return errorResponse(
      "決済画面を開けませんでした。恐れ入りますが、時間をおいて再度お試しください。",
      502,
    );
  }
}
