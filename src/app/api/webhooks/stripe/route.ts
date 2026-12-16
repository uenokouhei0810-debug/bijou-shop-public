/*
 * Stripe の Webhook を受け取る API
 *
 * POST /api/webhooks/stripe
 * - 署名（Stripe-Signature ヘッダー）を必ず検証し、通らないものは 400 で拒否する
 * - 注文の確定は checkout.session.completed（後払い系は async_payment_succeeded）で行う
 * - 注文の記録は Stripe を正とする（DB は未導入）。確定済みの印を PaymentIntent のメタデータに付け、
 *   同じイベントが複数回届いても二重に処理しない
 *
 * 現状の「処理」はサーバーログへの出力だけ。発送管理・在庫・メール通知などは未実装。
 */
import Stripe from "stripe";
import { getStripe, getWebhookSecret, logPaymentError } from "@/lib/stripe";

/** 確定済みの印（PaymentIntent のメタデータのキーと値） */
const ORDER_STATUS_KEY = "bijou_order_status";
const ORDER_CONFIRMED = "confirmed";

/**
 * このサーバーで処理済みのイベント ID（再送をすぐ見分けるための補助）
 * サーバーが再起動すると消えるので、本当の判定は PaymentIntent のメタデータで行う。
 */
const handledEventIds = new Set<string>();

/** 支払い済みの Checkout Session を注文として確定する */
async function confirmOrder(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
  eventId: string,
): Promise<void> {
  if (session.payment_status !== "paid") {
    // コンビニ払いなど、支払いがまだのもの。支払い完了時に async_payment_succeeded が届く
    console.info(
      `[webhook] 支払い待ちの注文: session=${session.id} status=${session.payment_status}`,
    );
    return;
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;
  if (!paymentIntentId) {
    console.error(`[webhook] PaymentIntent が見つかりません: session=${session.id}`);
    return;
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (paymentIntent.metadata[ORDER_STATUS_KEY] === ORDER_CONFIRMED) {
    console.info(`[webhook] 確定済みの注文のため処理を省略: session=${session.id}`);
    return;
  }

  await stripe.paymentIntents.update(
    paymentIntentId,
    {
      metadata: {
        [ORDER_STATUS_KEY]: ORDER_CONFIRMED,
        bijou_checkout_session: session.id,
      },
    },
    // 同じイベントの再送で更新が重ならないようにする
    { idempotencyKey: `bijou-confirm-${eventId}` },
  );

  // お客さまの氏名・住所・連絡先はログに出さない（Stripe ダッシュボードで確認する）
  console.info(
    `[webhook] 注文を確定: session=${session.id} items=${session.metadata?.items ?? "-"} total=${session.amount_total ?? "-"}円`,
  );
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "署名がありません。" }, { status: 400 });
  }

  let stripe: Stripe;
  let secret: string;
  try {
    stripe = getStripe();
    secret = getWebhookSecret();
  } catch (error) {
    logPaymentError("webhook", error);
    // 設定が整うまでは 500 を返し、Stripe 側の再送に任せる
    return Response.json({ error: "受け付けできませんでした。" }, { status: 500 });
  }

  // 署名の検証には、加工していない生の本文が必要
  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch {
    console.warn("[webhook] 署名の検証に失敗したリクエストを拒否しました");
    return Response.json({ error: "署名を確認できませんでした。" }, { status: 400 });
  }

  if (handledEventIds.has(event.id)) {
    return Response.json({ received: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await confirmOrder(stripe, event.data.object, event.id);
        break;
      case "checkout.session.async_payment_failed":
        console.info(
          `[webhook] 支払いが完了しなかった注文: session=${event.data.object.id}`,
        );
        break;
      default:
        // ほかのイベントは今のところ使わない
        break;
    }
  } catch (error) {
    logPaymentError("webhook", error);
    // 500 を返すと Stripe が時間をおいて再送する
    return Response.json({ error: "処理に失敗しました。" }, { status: 500 });
  }

  // 補助の記録が増え続けないよう、一定数を超えたら空にする
  if (handledEventIds.size >= 1000) handledEventIds.clear();
  handledEventIds.add(event.id);
  return Response.json({ received: true });
}
