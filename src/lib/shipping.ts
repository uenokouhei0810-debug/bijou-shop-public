/*
 * 送料の設定（ここ 1 か所で管理する）
 *
 * 全国一律 350 円（税込）。依頼主の確定情報（2026-11-12）。送料無料になる条件は設けていない。
 *
 * - 税込の円単位の整数。src/lib/checkout.ts が Stripe Checkout の shipping_options に反映し、
 *   カートページの合計（小計＋送料）にも表示される
 * - null にすると送料を請求しない（Stripe の決済画面にも送料の行は出ない）
 */
export const SHIPPING_FEE: number | null = 350;

/** カートページと Stripe の決済画面に出す送料の名前 */
export const SHIPPING_LABEL = "送料（全国一律）";
