/*
 * サイトの文言
 *
 * 【重要】依頼主から届いていない文言は仮置きです。
 * 届いたらこのファイルを差し替えてください（ページ側は書き換え不要）。
 *
 * 確定しているもの:
 * - ブランド名「bijou」とロゴ画像（依頼主の台紙の手書きロゴ）
 * - 英文のひとこと（サンクスカードの表記。依頼主の希望で掲載を続ける）
 * - 活動紹介文（home.about.body。依頼主の原文どおり。書き換えないこと）
 *
 * 仮置き・未定のもの（「仮」「未定」とコメントしてある箇所）:
 * - 各見出し、写真のキャプション、法的ページの見出し項目
 * - null のものは画面に「準備中」と表示される
 */

import { contactEmail } from "./legal";
import { categories } from "./products";

/**
 * 公開先の URL（シェア時のカード・sitemap・robots で使う）
 * 環境変数 NEXT_PUBLIC_SITE_URL があればそれを、なければ仮公開先を使う。
 */
function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      return new URL(configured).origin;
    } catch {
      // 形式が正しくないときは仮公開先を使う
    }
  }
  return "https://bijou-shop.vercel.app";
}

/**
 * 商品データに結び付けない写真（紹介欄やギャラリーで使う）
 * alt とキャプションは写真を見て分かる範囲にとどめ、石の名前や由来は書かない。
 */
export type SitePhoto = {
  /** public/ からのパス */
  src: string;
  /** 画像の実寸（縦横比を保つために使う） */
  width: number;
  height: number;
  /** 写真の内容を伝える代替テキスト */
  alt: string;
  /** 写真の下に添えるカテゴリ名（仮） */
  caption: string;
};

export const site = {
  /** ブランド名（写真のカードの表記どおり） */
  name: "bijou",
  /** ロゴ画像（依頼主の台紙の手書きロゴを撮影し、背景を透過して本文色にしたもの） */
  logo: { src: "/images/brand/logo.png", width: 900, height: 719 },
  /** サンクスカードの英文（あしらいとして使う。カードの表記どおり） */
  cardMessage: "thank you so much ! for my loves we happy !!",
  /** ロゴの下などに添える業態の説明（仮） */
  tagline: "ハンドメイドアクセサリー",
  /** 検索結果などに出るサイトの説明（活動紹介文の内容の範囲でまとめたもの） */
  description:
    "天然石の個性や美しさを生かしたアクセサリーと、フランス・パリの奇跡のメダイユ協会から直接購入した本物のメダイを使用したアクセサリーをお届けする、ハンドメイドアクセサリーのお店「bijou」です。",
  /** 公開先の URL（末尾の / なし） */
  url: resolveSiteUrl(),
  /** お問い合わせ先のメールアドレス */
  contactEmail,
  /**
   * Instagram のアカウント URL（依頼主から 2026-12-02 に受け取ったもの。追跡用の ?以降は外した）
   * null にすると、お問い合わせページとフッターの Instagram のリンクが消える
   */
  instagramUrl: "https://www.instagram.com/bun.bijou15/" as string | null,
} as const;

/** ヘッダー・メニューのナビゲーション */
export const mainNav: { href: string; label: string }[] = [
  { href: "/products", label: "すべての商品" },
  ...categories.map((category) => ({
    href: `/products/category/${category.id}`,
    label: category.label,
  })),
];

/** 法的ページへのリンク（フッター・メニューで使う） */
export const legalNav: { href: string; label: string }[] = [
  { href: "/legal/tokushoho", label: "特定商取引法に基づく表記" },
  { href: "/legal/privacy", label: "プライバシーポリシー" },
  { href: "/legal/shipping-returns", label: "送料・返品について" },
  { href: "/contact", label: "お問い合わせ" },
];

/** トップページの文言 */
export const home = {
  hero: {
    /** ヒーローに使う商品の ID（仮に選んだ写真） */
    productId: "medaille-necklace-gold",
    /**
     * ロゴの下の一文（依頼主の指定どおり。2026-12-05）
     * 「天然石と奇跡のメダイのハンドメイドアクセサリー」を、スマートフォンで変な位置で
     * 折り返さないよう 2 つに分けて持つ（つなげると原文どおり）。
     */
    leadLines: ["天然石と奇跡のメダイの", "ハンドメイドアクセサリー"],
    /** ファーストビューの下の、目立たないスクロール誘導の文字（おすすめ商品の欄へ移る） */
    cta: "商品を見る",
  },
  category: { eyebrow: "Category", title: "カテゴリから探す" },
  featured: { eyebrow: "Pick up", title: "おすすめ", more: "すべての商品を見る" }, // 見出しは仮
  about: {
    eyebrow: "About",
    title: "bijou について", // 見出しは仮
    /**
     * 活動紹介文（依頼主の原文どおり。一字一句変えないこと）
     * null にすると画面には「準備中」と表示される。
     */
    body: [
      "天然石アクセサリーbijouです。",
      "天然石の個性や美しさを生かしたアクセサリーを一つ一つ心を込めて製作していきます。",
      "またフランス🇫🇷パリの奇跡のメダイユ協会から直接購入した本物のメダイを使用したアクセサリーもお届けしています。",
      "日常使いからちょっとしたお出かけまで身に着けると心が華やぐアクセサリーをお楽しみ下さい。",
    ].join("\n") as string | null,
    /** 紹介欄に添える写真の商品 ID（仮に選んだ写真） */
    productId: "medaille-bracelet",
  },
  /**
   * 紹介文の 2 本柱（天然石 / 奇跡のメダイ）
   * lead は紹介文からの抜き出し（原文のまま）。解説は足さない。
   */
  pillars: [
    {
      id: "stones",
      eyebrow: "Stones",
      title: "天然石", // 見出しは仮
      lead: "天然石の個性や美しさを生かしたアクセサリー",
      photos: [
        {
          src: "/images/photo-04.png",
          width: 1086,
          height: 1448,
          alt: "色とりどりの天然石を使ったイヤーカフ 9 点",
          caption: "イヤーカフ",
        },
        {
          src: "/images/photo-06.png",
          width: 1086,
          height: 1448,
          alt: "竹の丸いトレーに並んだ天然石のチャーム",
          caption: "チャーム",
        },
        {
          src: "/images/photo-05.png",
          width: 1086,
          height: 1448,
          alt: "天然石とパールのリング 5 点と bijou のカード",
          caption: "リング",
        },
      ],
    },
    {
      id: "medai",
      eyebrow: "Médaille",
      title: "奇跡のメダイ", // 見出しは仮
      lead: "フランス🇫🇷パリの奇跡のメダイユ協会から直接購入した本物のメダイを使用したアクセサリー",
      photos: [
        {
          src: "/images/photo-13.png",
          width: 1086,
          height: 1448,
          alt: "ピンクゴールド・ゴールド・シルバーのチェーンのメダイネックレス 5 本",
          caption: "ネックレス",
        },
        {
          src: "/images/photo-01.png",
          width: 1086,
          height: 1448,
          alt: "青・シルバー・ゴールドのメダイ 5 点",
          caption: "メダイ",
        },
        {
          src: "/images/photo-08.png",
          width: 1086,
          height: 1448,
          alt: "ゴールドのメダイネックレス 5 本",
          caption: "ネックレス",
        },
      ],
    },
  ] satisfies {
    id: string;
    eyebrow: string;
    title: string;
    lead: string;
    photos: SitePhoto[];
  }[],
  gallery: {
    eyebrow: "Gallery",
    title: "ギャラリー", // 見出しは仮
    /** ギャラリーに並べる商品の ID（仮に選んだ並び。商品詳細へリンクする） */
    productIds: [
      "ruby-hematite-ear-cuff",
      "medaille-necklace-blue",
      "ruby-emerald-hematite-earrings",
      "chain-bracelet-black-spinel",
    ],
    /** 商品データに結び付けていない写真（リンクなしで並べる） */
    photos: [
      {
        src: "/images/photo-14.png",
        width: 1024,
        height: 1536,
        alt: "パールのイヤリングと水色の天然石のブレスレット、bijou のカード",
        caption: "イヤリング・ブレスレット",
      },
    ] satisfies SitePhoto[],
  },
} as const;

/** 準備中の箇所に出す共通の文言 */
export const placeholder = {
  price: "価格未定",
  description: "商品説明は準備中です。",
  detail: "準備中",
  about: "ブランドの紹介文は準備中です。",
  legal: "準備中です。内容が決まり次第、掲載します。",
  /** 価格未定の商品の「カートに入れる」ボタンに添える */
  notForSale: "価格が決まり次第、ご購入いただけるようになります。",
  /** 売り切れの商品に出す表示 */
  soldOut: "SOLD OUT",
  soldOutNote: "申し訳ございません。この商品は売り切れです。",
} as const;

/** 商品詳細ページの「着用イメージ」の欄（依頼主の指定どおり。2026-12-05） */
export const wearSection = {
  eyebrow: "Wearing",
  title: "着用イメージ",
  note: "※着用イメージです（AI生成）",
} as const;

/* 法的ページの本文は src/data/legal.ts にある */
export { legalPages, type LegalPageContent } from "./legal";
