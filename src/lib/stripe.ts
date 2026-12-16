/*
 * Stripe のサーバー用クライアント
 *
 * シークレットキーを扱うので、サーバーでだけ読み込む（server-only）。
 * ブラウザ向けのコードから import するとビルドエラーになる。
 *
 * キーは .env.local に置く（値はコードやログに書かない）。
 * - STRIPE_SECRET_KEY     : シークレットキー（手元はテストモードの sk_test_ / rk_test_。
 *                           本番キー sk_live_ / rk_live_ は Vercel の本番環境にだけ設定する）
 * - STRIPE_WEBHOOK_SECRET : Webhook の署名シークレット（whsec_）
 */
import "server-only";
import Stripe from "stripe";

/** キーが未設定・不正なときのエラー（内容はサーバーのログにだけ出す） */
export class StripeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StripeConfigError";
  }
}

/** お客さま向けに出す文言（内部の事情は出さない） */
export const PAYMENT_UNAVAILABLE_MESSAGE =
  "ただいまオンラインでのご購入を受け付けられません。恐れ入りますが、時間をおいて再度お試しください。";

let client: Stripe | null = null;

/**
 * Stripe クライアントを返す（初回に作成）
 * ビルド時にキーが無くても落ちないよう、使うときに初めて作る。
 */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new StripeConfigError(
      "STRIPE_SECRET_KEY が設定されていません（.env.local を確認してください）",
    );
  }
  // 本番キー（sk_live_ / rk_live_）は Vercel の本番環境（公開中のサイト）でだけ使える。
  // 2026-11-29 に依頼主の指示で本番に切り替えた。手元の開発（npm run dev など）では
  // 誤って本物の決済が起きないよう、これまでどおりテストモードのキーだけを受け付ける。
  const isTestKey = key.startsWith("sk_test_") || key.startsWith("rk_test_");
  const isLiveKey = key.startsWith("sk_live_") || key.startsWith("rk_live_");
  const isProductionSite = process.env.VERCEL_ENV === "production";
  if (!isTestKey && !(isLiveKey && isProductionSite)) {
    throw new StripeConfigError(
      isLiveKey
        ? "本番キーは公開中のサイト（Vercel の本番環境）でだけ使えます。手元ではテストモードのキーを使ってください"
        : "STRIPE_SECRET_KEY の形式が正しくありません（sk_ / rk_ で始まるキーを設定してください）",
    );
  }
  client ??= new Stripe(key);
  return client;
}

/** Webhook の署名シークレットを返す */
export function getWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    throw new StripeConfigError(
      "STRIPE_WEBHOOK_SECRET が設定されていません（.env.local を確認してください）",
    );
  }
  return secret;
}

/**
 * 決済まわりのエラーをサーバーのログに出す
 * キーやカード情報は含めない。Stripe のエラーは種類とコードだけを残す。
 */
export function logPaymentError(context: string, error: unknown): void {
  if (error instanceof StripeConfigError) {
    console.error(`[${context}] 設定エラー: ${error.message}`);
  } else if (error instanceof Stripe.errors.StripeError) {
    console.error(
      `[${context}] Stripe エラー: type=${error.type} code=${error.code ?? "-"} requestId=${error.requestId ?? "-"}`,
    );
  } else if (error instanceof Error) {
    console.error(`[${context}] エラー: ${error.name}: ${error.message}`);
  } else {
    console.error(`[${context}] 不明なエラー`);
  }
}
