import { notFound } from "next/navigation";
import { findProduct, products } from "@/data/products";
import {
  renderShareImage,
  shareImageContentType,
  shareImageSize,
} from "@/lib/share-image";

/* 商品詳細ページのシェア用画像（その商品の写真とロゴ） */

export const alt = "商品の写真";
export const size = shareImageSize;
export const contentType = shareImageContentType;

/** 商品の数だけ事前に作る */
export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = findProduct(id);
  if (!product) {
    notFound();
  }
  return renderShareImage(product.image.src);
}
