/*
 * 法的ページの本文
 *
 * body はユーザー提供の情報（2026-11-23）をもとにした文面。
 * body が null の項目は画面に「準備中」と表示される。正式な情報が届いたら差し替えること。
 * 返品・交換の文面はユーザーの原文どおり。勝手に書き換えないこと。
 */

import { SHIPPING_FEE } from "@/lib/shipping";

export type LegalItem = {
  label: string;
  /** 本文。段落は改行（\n）で区切る。未定のときは null */
  body: string | null;
};

export type LegalPageContent = {
  title: string;
  /** 項目の前に置く前書き（任意） */
  lead?: string;
  items: LegalItem[];
};

/** 返品・交換について（ユーザーの原文どおり） */
const returnsPolicy = [
  "商品には万全を期しておりますが、万が一、初期不良や配送中の破損、またはご注文と異なる商品が届いた場合は、商品到着後7日以内にご連絡ください。確認のうえ、返品または交換にて対応させていただきます。この場合の送料は当店が負担いたします。",
  "お客様都合による返品・交換（イメージ違い、サイズ違い、注文間違いなど）は、原則としてお受けしておりません。",
  "また、天然石は一つひとつ色合いや形、模様が異なります。天然石特有の内包物や小さな傷などもございますので、天然素材ならではの個性としてご理解ください。",
  "ハンドメイド作品のため、個体差があることをあらかじめご了承ください。",
].join("\n");

/** お問い合わせ先のメールアドレス（お問い合わせページでも使う） */
export const contactEmail = "bijou.info.15@gmail.com";
const discloseOnRequest =
  `ご請求があれば遅滞なく開示いたします。${contactEmail} までご連絡ください。`;
const shippingDays = "ご注文から3〜5日で発送いたします。";
const shippingFee =
  SHIPPING_FEE === null
    ? null
    : `全国一律 ¥${SHIPPING_FEE.toLocaleString("ja-JP")}（税込）`;

export const legalPages = {
  tokushoho: {
    title: "特定商取引法に基づく表記",
    items: [
      { label: "販売業者", body: "ippo" },
      // 運営責任者・所在地・電話番号はユーザーの希望で非掲載（2026-11-23）。請求があれば開示する旨の表示で省略している
      { label: "運営責任者", body: discloseOnRequest },
      { label: "所在地", body: discloseOnRequest },
      { label: "電話番号", body: discloseOnRequest },
      { label: "メールアドレス", body: contactEmail },
      { label: "販売価格", body: "各商品ページに税込価格で表示しています。" },
      { label: "商品代金以外の必要料金", body: shippingFee && `送料（${shippingFee}）` },
      { label: "お支払い方法", body: "クレジットカード" },
      { label: "お支払い時期", body: "ご注文時にお支払いが確定します。" },
      { label: "商品の引渡し時期", body: shippingDays },
      { label: "返品・交換について", body: returnsPolicy },
    ],
  },
  // ユーザー確認済みの文面（2026-11-23）。お知らせメール（宣伝メール）は当面送らないため利用目的に含めていない。
  // 送ることになったら、ここへの追記と購入時の同意の仕組みが必要（ユーザーとサイト完成後に相談する約束）
  privacy: {
    title: "プライバシーポリシー",
    lead: "ippo（以下「当店」）は、bijou のオンラインショップ（以下「本サイト」）でお預かりするお客様の個人情報を、以下のとおり取り扱います。",
    items: [
      {
        label: "取得する情報",
        body: [
          "当店は、ご注文やお問い合わせの際に、次の情報をお預かりします。",
          "・お名前、ご住所、電話番号、メールアドレス",
          "・ご注文の内容",
          "クレジットカード情報は、決済サービス「Stripe」が直接お預かりします。当店はカード番号を受け取らず、保存もしません。",
        ].join("\n"),
      },
      {
        label: "利用目的",
        body: [
          "お預かりした個人情報は、次の目的に限って利用します。",
          "・ご注文の商品の発送",
          "・ご注文やお支払いの確認・ご連絡",
          "・お問い合わせへの返信",
        ].join("\n"),
      },
      {
        label: "第三者への提供",
        body: [
          "当店は、次の場合を除き、お客様の個人情報を第三者に提供しません。",
          "・商品をお届けするため、配送業者にお名前・ご住所・電話番号を伝える場合",
          "・お支払いの処理のため、Stripe に必要な情報を伝える場合",
          "・法令にもとづく場合",
        ].join("\n"),
      },
      {
        label: "安全管理",
        body: "当店は、お預かりした個人情報がなくなったり、外にもれたりしないよう、適切に管理します。",
      },
      // ユーザー確認済みの文面（2026-12-02）。@vercel/analytics を入れたことに合わせて追記
      {
        label: "アクセス解析",
        body: "本サイトでは、サイトの改善のため、Vercel 社のアクセス解析（Vercel Web Analytics）を利用しています。どのページが何回見られたかなどを、個人を特定しない形で集計しています。Cookie は使用していません。",
      },
      {
        label: "開示・訂正・削除のご請求",
        body: "ご自身の個人情報の開示・訂正・削除をご希望の場合は、下記のお問い合わせ窓口までご連絡ください。ご本人であることを確認したうえで、すみやかに対応します。",
      },
      { label: "お問い合わせ窓口", body: `ippo\nメールアドレス：${contactEmail}` },
      {
        label: "このポリシーの変更",
        body: "このポリシーの内容は、必要に応じて変更することがあります。変更後の内容は本サイトに掲載した時点から適用します。",
      },
      // 制定日はサイトの公開日（ユーザー指定）。2026-11-23 に公開
      { label: "制定日", body: "2026年11月23日" },
    ],
  },
  shippingReturns: {
    title: "送料・返品について",
    items: [
      { label: "送料", body: shippingFee },
      { label: "発送までの日数", body: shippingDays },
      { label: "返品・交換について", body: returnsPolicy },
    ],
  },
} satisfies Record<string, LegalPageContent>;
