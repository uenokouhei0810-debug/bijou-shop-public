import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { categoryLabel, type Product } from "@/data/products";
import { placeholder } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { productPhotoName, productPhotoShare } from "./product-transition";

/**
 * 商品カード（一覧用）
 * 写真は 4:5 の枠に収め、はみ出す部分は切り取る（引き伸ばしはしない）。
 * 写真全体は商品詳細ページで見せる。
 * 詳細へ移動するときは、この写真が詳細ページのメイン写真へ移動・拡大する（View Transition）。
 * ホバーできる端末では、写真が枠の中でゆっくり少し拡大する。
 */
export function ProductCard({
  product,
  sizes,
  headingLevel: Heading = "h3",
  morph = true,
}: {
  product: Product;
  /** 商品名の見出しレベル（置く場所の見出し階層に合わせる） */
  headingLevel?: "h2" | "h3";
  /** 表示幅の目安（next/image の sizes） */
  sizes: string;
  /** 詳細ページとの間で写真を移動させるか（詳細ページの「ほかの商品」では false） */
  morph?: boolean;
}) {
  const image = (
    <Image
      src={product.image.src}
      alt={product.name}
      fill
      sizes={sizes}
      className={`object-cover transition-transform duration-1000 ease-photo group-hover:scale-105 ${
        product.soldOut ? "opacity-70" : ""
      }`}
    />
  );

  return (
    <article>
      {/* data-cursor="view": パソコンでは、カーソルが「view」の円になる（CustomCursor） */}
      <Link
        href={`/products/${product.id}`}
        data-cursor="view"
        className="group block"
      >
        {/* isolate: Safari で拡大中に角丸から写真がはみ出さないようにする */}
        <div className="relative isolate aspect-4/5 overflow-hidden rounded-photo bg-beige shadow-soft">
          {morph ? (
            <ViewTransition
              name={productPhotoName(product.id)}
              share={productPhotoShare}
              default="none"
            >
              {image}
            </ViewTransition>
          ) : (
            image
          )}
          {product.soldOut ? (
            <span className="absolute top-3 left-3 rounded-full bg-cocoa px-3 py-1 text-xs tracking-widest text-kinari">
              {placeholder.soldOut}
            </span>
          ) : null}
        </div>
        <div className="px-1 pt-4">
          <p className="text-xs text-ink-soft">
            {categoryLabel(product.category)}
          </p>
          <Heading className="mt-1 text-sm leading-relaxed font-medium underline-offset-4 group-hover:underline">
            {product.name}
          </Heading>
          <p className="mt-1 text-sm text-ink-soft">
            {formatPrice(product.price)}
            {product.soldOut ? (
              <span className="ml-2 text-clay">{placeholder.soldOut}</span>
            ) : null}
          </p>
        </div>
      </Link>
    </article>
  );
}
