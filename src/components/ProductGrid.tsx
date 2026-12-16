import type { Product } from "@/data/products";
import { ProductCard } from "./ProductCard";

/**
 * 商品カードの並び
 * スマートフォンは 2 列、広くなるにつれて 3 列・4 列にする。
 */
export function ProductGrid({
  products,
  headingLevel = "h3",
  morph = true,
}: {
  products: Product[];
  /** 商品名の見出しレベル（置く場所の見出し階層に合わせる） */
  headingLevel?: "h2" | "h3";
  /** 詳細ページとの間で写真を移動させるか */
  morph?: boolean;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-8 md:gap-y-14 lg:grid-cols-4">
      {/* 画面より下にあるカードは、画面に入ったときに順にフェードアップする */}
      {products.map((product) => (
        <li key={product.id} data-reveal="photo">
          <ProductCard
            product={product}
            headingLevel={headingLevel}
            morph={morph}
            sizes="(min-width: 1152px) 264px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          />
        </li>
      ))}
    </ul>
  );
}
