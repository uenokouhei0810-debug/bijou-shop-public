/*
 * 商品データ
 *
 * 商品名・価格・説明は依頼主から届いた正式な文言です（2026-11-12 反映）。書き換えないこと。
 *
 * - 奇跡のメダイユネックレスの 2 点は「（ゴールド）」「（ブルー）」で呼び分ける（依頼主の確認済み）
 * - 全商品の価格は確定済み（2026-11-12）
 * - featured（トップページの「おすすめ」）は仮に選んだもの
 *
 * - price       : 税込価格（円単位の整数）。未定のときは null。
 *                 決済の金額はサーバー側でこの値から計算する（ブラウザから送られた金額は使わない）
 * - description : 依頼主から説明が届いていないものは null（画面には「準備中」と表示される）
 * - soldOut     : 売り切れなら true（「SOLD OUT」表示・購入不可）。依頼主の連絡で手動で切り替え、公開サイトへ反映する
 * - wearImages  : 着用イメージ（AI 生成）の写真。商品写真（実物）とは別枠で、商品詳細ページの
 *                 「着用イメージ」の欄に出す。空の配列なら欄ごと出さない。
 *                 写真は public/images/ に置き（例: wear-01.jpg）、実寸の幅と高さも書く
 * - id          : URL（/products/[id]）とカート・決済で使う識別子。
 *                 カートに入っている ID が変わると買えなくなるので、公開後は変えないこと
 */

/** カテゴリの識別子 */
export type CategoryId = "necklace" | "bracelet" | "earring";

export type Category = {
  id: CategoryId;
  /** 画面に出すカテゴリ名 */
  label: string;
};

/** カテゴリ一覧（並び順はナビゲーションの表示順） */
export const categories: Category[] = [
  { id: "necklace", label: "ネックレス" },
  { id: "bracelet", label: "ブレスレット" },
  { id: "earring", label: "ピアス・イヤーカフ" },
];

export type ProductImage = {
  /** public/ からのパス */
  src: string;
  /** 画像の実寸（縦横比を保つために使う） */
  width: number;
  height: number;
};

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  /** 税込価格（円）。未定のときは null */
  price: number | null;
  /** 商品説明。未定のときは null */
  description: string | null;
  image: ProductImage;
  featured: boolean;
  /**
   * 売り切れかどうか。true にすると「SOLD OUT」と表示され、カートに入れられなくなる
   * （決済 API でも受け付けない）。在庫数は持たず、依頼主の連絡を受けて手動で切り替える
   */
  soldOut: boolean;
  /** 着用イメージ（AI 生成）の写真。空なら商品詳細ページに欄を出さない */
  wearImages: ProductImage[];
};

/** 奇跡のメダイユの商品に共通する説明（依頼主の原文どおり） */
const medailleDescription = "フランス、パリ、奇跡のメダイユ協会のメダイを使用";

/** 商品一覧 */
export const products: Product[] = [
  {
    id: "medaille-necklace-gold",
    name: "奇跡のメダイユネックレス（ゴールド）",
    category: "necklace",
    price: 5500,
    description: medailleDescription,
    image: { src: "/images/product-01.png", width: 1086, height: 1448 },
    featured: false,
    soldOut: true,
    // 着用イメージは仮（2026-12-05、Higgsfield で商品写真をもとに AI 生成。本物の写真が届いたら差し替える）
    wearImages: [{ src: "/images/wear-01.jpg", width: 928, height: 1152 }],
  },
  {
    id: "medaille-necklace-blue",
    name: "奇跡のメダイユネックレス（ブルー）",
    category: "necklace",
    price: 5500,
    description: medailleDescription,
    image: { src: "/images/product-02.png", width: 1086, height: 1448 },
    featured: true,
    soldOut: true,
    // 着用イメージは仮（2026-12-05、Higgsfield で商品写真をもとに AI 生成。本物の写真が届いたら差し替える）
    wearImages: [{ src: "/images/wear-02.jpg", width: 928, height: 1152 }],
  },
  {
    id: "chain-bracelet-black-spinel",
    name: "じゃらじゃらチェーンブレスレット(ブラックスピネル)",
    category: "bracelet",
    price: 4000,
    description: null,
    image: { src: "/images/product-03.png", width: 1086, height: 1448 },
    featured: true,
    soldOut: true,
    // 着用イメージは仮（2026-12-05、Higgsfield で商品写真をもとに AI 生成。本物の写真が届いたら差し替える）
    wearImages: [{ src: "/images/wear-03.jpg", width: 928, height: 1152 }],
  },
  {
    id: "medaille-bracelet",
    name: "奇跡のメダイユブレスレット",
    category: "bracelet",
    price: 4000,
    description: medailleDescription,
    image: { src: "/images/product-04.png", width: 1199, height: 1312 },
    featured: false,
    soldOut: true,
    // 着用イメージは仮（2026-12-05、Higgsfield で商品写真をもとに AI 生成。本物の写真が届いたら差し替える）
    wearImages: [{ src: "/images/wear-04.jpg", width: 928, height: 1152 }],
  },
  {
    id: "ruby-emerald-hematite-earrings",
    name: "ルビー、エメラルド、ヘマタイトピアス",
    category: "earring",
    price: 3500,
    description: "サージカルステンレス(ピアス部分)",
    image: { src: "/images/product-05.png", width: 1199, height: 1312 },
    featured: true,
    soldOut: true,
    // 着用イメージは仮（2026-12-05、Higgsfield で商品写真をもとに AI 生成。本物の写真が届いたら差し替える）
    wearImages: [{ src: "/images/wear-05.jpg", width: 928, height: 1152 }],
  },
  {
    id: "ruby-hematite-ear-cuff",
    name: "ルビー、ヘマタイトのイヤカフ",
    category: "earring",
    price: 2800,
    description: null,
    image: { src: "/images/product-06.png", width: 1199, height: 1312 },
    featured: false,
    soldOut: true,
    wearImages: [],
  },
  {
    id: "emerald-hematite-ear-cuff",
    name: "エメラルド、ヘマタイトのイヤカフ",
    category: "earring",
    price: 2800,
    description: null,
    image: { src: "/images/product-07.png", width: 1086, height: 1448 },
    featured: true,
    soldOut: true,
    wearImages: [],
  },
];

/** ID から商品を探す（見つからなければ undefined） */
export function findProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

/** 文字列がカテゴリの識別子かどうかを確かめる */
export function isCategoryId(value: string): value is CategoryId {
  return categories.some((category) => category.id === value);
}

/** カテゴリの識別子から表示名を得る */
export function categoryLabel(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.label ?? "";
}

/** カテゴリに属する商品を返す */
export function productsInCategory(id: CategoryId): Product[] {
  return products.filter((product) => product.category === id);
}
