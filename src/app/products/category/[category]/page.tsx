import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CategoryFilter } from "@/components/CategoryFilter";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { ProductGrid } from "@/components/ProductGrid";
import { openGraph } from "@/lib/seo";
import {
  categories,
  categoryLabel,
  isCategoryId,
  productsInCategory,
} from "@/data/products";

/*
 * 実在するカテゴリのページは下の generateStaticParams ですべて事前に生成している。
 * 一覧にないカテゴリは 404 を正しく返したいので、読み込み中の仮表示（Suspense）は挟まず、
 * 「即時表示の検証」の対象から外している。
 */
export const instant = false;

/** カテゴリの数だけページを事前に生成する */
export function generateStaticParams() {
  return categories.map((category) => ({ category: category.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/category/[category]">): Promise<Metadata> {
  const { category } = await params;
  if (!isCategoryId(category)) {
    return {};
  }
  const title = categoryLabel(category);
  return { title, openGraph: openGraph({ title }) };
}

/** 商品一覧ページ（カテゴリで絞り込んだ状態） */
export default async function CategoryPage({
  params,
}: PageProps<"/products/category/[category]">) {
  const { category } = await params;
  if (!isCategoryId(category)) {
    notFound();
  }

  const label = categoryLabel(category);
  const items = productsInCategory(category);

  return (
    <PageTransition>
      <Container>
        <Breadcrumb
          items={[
            { label: "ホーム", href: "/" },
            { label: "商品一覧", href: "/products" },
            { label },
          ]}
        />
        <PageHeader eyebrow="Items" title={label} />
        <CategoryFilter current={category} />
        <p className="mt-10 text-center text-xs text-ink-soft">
          全 {items.length} 点
        </p>
        <div className="mt-6">
          {items.length > 0 ? (
            <ProductGrid products={items} headingLevel="h2" />
          ) : (
            <p className="py-16 text-center text-sm text-ink-soft">
              このカテゴリの商品は、ただいま準備中です。
            </p>
          )}
        </div>
      </Container>
    </PageTransition>
  );
}
