import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import type Stripe from "stripe";
import { ButtonLink } from "@/components/ButtonLink";
import { ClearCart } from "@/components/ClearCart";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { isCheckoutSessionId } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import { getStripe, logPaymentError } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "ご注文完了",
  // 決済後にだけ見せるページなので、検索結果には出さない
  robots: { index: false },
};

/**
 * 購入完了ページ
 * URL の session_id をサーバー側で Stripe に問い合わせ、支払い済み（paid）のときだけ完了として表示する。
 * 確認できないときは完了扱いにせず、カートやトップページへ案内する。
 */
export default function OrderCompletePage({
  searchParams,
}: PageProps<"/order/complete">) {
  return (
    <PageTransition>
      <Container>
        {/* 問い合わせの結果はリクエストごとに変わるので、Suspense の中で読み込む */}
        <Suspense
          fallback={
            <p className="py-24 text-center text-sm text-ink-soft">
              ご注文を確認しています…
            </p>
          }
        >
          <OrderResult searchParams={searchParams} />
        </Suspense>
      </Container>
    </PageTransition>
  );
}

type Verified =
  | { status: "paid"; session: Stripe.Checkout.Session }
  | { status: "unpaid" }
  | { status: "error" };

/** session_id を Stripe に問い合わせて、支払い済みかどうかを確かめる */
async function verifySession(sessionId: unknown): Promise<Verified> {
  if (!isCheckoutSessionId(sessionId)) {
    return { status: "unpaid" };
  }
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["line_items"],
    });
    return session.payment_status === "paid"
      ? { status: "paid", session }
      : { status: "unpaid" };
  } catch (error) {
    logPaymentError("order-complete", error);
    return { status: "error" };
  }
}

async function OrderResult({
  searchParams,
}: {
  searchParams: PageProps<"/order/complete">["searchParams"];
}) {
  const { session_id: sessionId } = await searchParams;
  // Stripe への問い合わせ（内部で現在時刻を使う）は、必ずアクセスがあってから行う
  await connection();
  const result = await verifySession(sessionId);

  if (result.status !== "paid") {
    return (
      <>
        <PageHeader eyebrow="Order" title="ご注文を確認できませんでした">
          <p>
            {result.status === "error"
              ? "ただいまご注文の状況を確認できません。恐れ入りますが、時間をおいてこのページを再読み込みしてください。"
              : "お支払いが完了していないか、ご注文の情報が見つかりませんでした。カートの内容は残っていますので、もう一度お手続きください。"}
          </p>
        </PageHeader>
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-center">
          <ButtonLink href="/cart">カートを見る</ButtonLink>
          <ButtonLink href="/" variant="outline">
            トップページへ戻る
          </ButtonLink>
        </div>
      </>
    );
  }

  const { session } = result;
  const lineItems = session.line_items?.data ?? [];
  const shipping = session.shipping_cost?.amount_total ?? null;

  return (
    <>
      {/* 支払いが確認できたので、カートを空にする */}
      <ClearCart />
      <PageHeader eyebrow="Thank you" title="ご注文ありがとうございます">
        <p>お支払いが完了しました。</p>
      </PageHeader>

      <div className="mx-auto max-w-prose">
        <section
          aria-labelledby="order-title"
          className="rounded-card border border-sand bg-paper px-6 py-8 shadow-soft"
        >
          <h2 id="order-title" className="text-sm font-medium">
            ご注文内容
          </h2>
          <ul className="mt-4 border-t border-sand text-sm">
            {lineItems.map((item) => (
              <li
                key={item.id}
                className="flex justify-between gap-4 border-b border-sand py-3"
              >
                <span>
                  {item.description}
                  <span className="text-ink-soft"> × {item.quantity ?? 1}</span>
                </span>
                <span className="shrink-0">{formatPrice(item.amount_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 text-sm">
            {shipping !== null ? (
              <div className="flex justify-between gap-4 py-2">
                <dt>送料</dt>
                <dd>{formatPrice(shipping)}</dd>
              </div>
            ) : null}
            {session.amount_total !== null ? (
              <div className="mt-1 flex justify-between gap-4 border-t border-sand pt-3 text-base font-medium">
                <dt>お支払い合計</dt>
                <dd>{formatPrice(session.amount_total)}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <div className="mt-10 text-center">
          <ButtonLink href="/" variant="outline">
            トップページへ戻る
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
