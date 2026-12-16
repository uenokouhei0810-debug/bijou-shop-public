import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CategoryFilter } from "@/components/CategoryFilter";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { ProductGrid } from "@/components/ProductGrid";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "商品一覧",
};

/** 商品一覧ページ（すべての商品） */
export default function ProductsPage() {
  return (
    <PageTransition>
      <Container>
        <Breadcrumb items={[{ label: "ホーム", href: "/" }, { label: "商品一覧" }]} />
        <PageHeader eyebrow="Items" title="商品一覧" />
        <CategoryFilter current={null} />
        <p className="mt-10 text-center text-xs text-ink-soft">
          全 {products.length} 点
        </p>
        <div className="mt-6">
          <ProductGrid products={products} headingLevel="h2" />
        </div>
      </Container>
    </PageTransition>
  );
}
