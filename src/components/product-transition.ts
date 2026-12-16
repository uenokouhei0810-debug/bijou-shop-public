import type { ViewTransitionClass } from "react";
import { CATEGORY_FILTER_TRANSITION } from "./PageTransition";

/*
 * 商品写真の移動（View Transition）の名前と動き
 *
 * 一覧の商品カードの写真と、商品詳細のメイン写真に同じ名前を付ける。
 * 一覧 → 詳細では写真が移動・拡大し、詳細 → 一覧（戻る・パンくず・メニュー）では元のカードへ戻る。
 * - カテゴリの絞り込みでは写真を動かさない（重ねて切り替えるだけ）
 * - 詳細ページの「ほかの商品」のカードには名前を付けない（ProductCard の morph={false}）。
 *   付けると、ほかの商品の写真まで画面の外へ飛んでいくため
 * 同じページに同じ名前を 2 つ置かないこと。
 */

/** 写真に付ける名前（商品ごとに一意） */
export function productPhotoName(id: string): string {
  return `product-photo-${id}`;
}

/** 写真を移動させるかどうか（globals.css の .product-photo） */
export const productPhotoShare: ViewTransitionClass = {
  [CATEGORY_FILTER_TRANSITION]: "none",
  default: "product-photo",
};
