import type { MetadataRoute } from "next";
import { categories, products } from "@/data/products";
import { legalNav, site } from "@/data/site";

/**
 * 検索エンジン向けのページ一覧（sitemap.xml）
 * 商品・カテゴリは商品データから作るので、商品を足せば自動で載る。
 * カートと購入完了ページは載せない。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;

  return [
    { url: url("/"), priority: 1 },
    { url: url("/products"), priority: 0.9 },
    ...categories.map((category) => ({
      url: url(`/products/category/${category.id}`),
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: url(`/products/${product.id}`),
      priority: 0.8,
      images: [url(product.image.src)],
    })),
    ...legalNav.map((item) => ({ url: url(item.href), priority: 0.3 })),
  ];
}
