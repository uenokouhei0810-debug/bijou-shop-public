import { findProduct } from "@/data/products";
import { home, site } from "@/data/site";
import {
  renderShareImage,
  shareImageContentType,
  shareImageSize,
} from "@/lib/share-image";

/*
 * サイト全体のシェア用画像（トップ・一覧・法的ページなど）
 * 写真はトップページのヒーローと同じ商品のもの。商品詳細ページは商品ごとの画像で上書きする。
 */

export const alt = `${site.name}｜${site.tagline}`;
export const size = shareImageSize;
export const contentType = shareImageContentType;

export default async function Image() {
  const product = findProduct(home.hero.productId);
  return renderShareImage(product?.image.src ?? "/images/product-01.png");
}
