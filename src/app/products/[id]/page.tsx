import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { AddToCartButton } from "@/components/AddToCartButton";
import { Breadcrumb } from "@/components/Breadcrumb";
import { buttonStyles } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { CartIcon } from "@/components/icons";
import { PageTransition } from "@/components/PageTransition";
import { ProductGrid } from "@/components/ProductGrid";
import {
  productPhotoName,
  productPhotoShare,
} from "@/components/product-transition";
import { SectionHeading } from "@/components/SectionHeading";
import {
  categoryLabel,
  findProduct,
  products,
  productsInCategory,
} from "@/data/products";
import { placeholder, wearSection } from "@/data/site";
import { formatPrice } from "@/lib/format";
import { openGraph } from "@/lib/seo";

/*
 * 実在する商品のページは下の generateStaticParams ですべて事前に生成している。
 * 一覧にない ID は 404 を正しく返したいので、読み込み中の仮表示（Suspense）は挟まず、
 * 「即時表示の検証」の対象から外している。
 */
export const instant = false;

/** 商品の数だけページを事前に生成する */
export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const product = findProduct(id);
  if (!product) {
    return {};
  }
  const description = product.description ?? undefined;
  return {
    title: product.name,
    description,
    // シェア時のカード（画像は同じフォルダの opengraph-image.tsx で商品ごとに作る）
    openGraph: openGraph({ title: product.name, description }),
  };
}

/** 商品詳細ページ */
export default async function ProductPage({
  params,
}: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = findProduct(id);
  if (!product) {
    notFound();
  }

  const label = categoryLabel(product.category);
  // 同じカテゴリのほかの商品（最大 4 点）
  const related = productsInCategory(product.category)
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return (
    <PageTransition>
      <Container>
        <Breadcrumb
          items={[
            { label: "ホーム", href: "/" },
            { label: "商品一覧", href: "/products" },
            { label, href: `/products/category/${product.category}` },
            { label: product.name },
          ]}
        />

        <article className="mt-4 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/*
            写真は切り取らず、元の縦横比のまま見せる
            一覧の商品カードから来たときは、カードの写真がここへ移動・拡大する（View Transition）。
            移動するのは写真だけにしたいので、角丸・下地・影は外側の枠に持たせる。
          */}
          <div>
            <div className="overflow-hidden rounded-photo bg-beige shadow-lift">
              <ViewTransition
                name={productPhotoName(product.id)}
                share={productPhotoShare}
                default="none"
              >
                <Image
                  src={product.image.src}
                  alt={product.name}
                  width={product.image.width}
                  height={product.image.height}
                  sizes="(min-width: 1152px) 504px, (min-width: 1024px) 45vw, 100vw"
                  loading="eager"
                  fetchPriority="high"
                  className="h-auto w-full"
                />
              </ViewTransition>
            </div>
          </div>

          <div className="lg:pt-6">
            <p className="text-xs text-ink-soft">{label}</p>
            <h1 className="mt-2 text-2xl leading-relaxed font-medium">
              {product.name}
            </h1>
            <p className="mt-4 text-xl">
              {formatPrice(product.price)}
              {product.soldOut ? (
                <span className="ml-3 align-middle rounded-full bg-cocoa px-3 py-1 text-xs tracking-widest text-kinari">
                  {placeholder.soldOut}
                </span>
              ) : null}
            </p>

            <div className="mt-8 border-t border-sand pt-8">
              {product.description ? (
                <p className="whitespace-pre-line">{product.description}</p>
              ) : (
                <p className="text-sm text-ink-soft">{placeholder.description}</p>
              )}
            </div>

            {/*
              価格が決まっていて売り切れでない商品だけカートに入れられる。
              売り切れ・価格未定の商品はボタンを押せない状態にして理由を添える。
            */}
            <div className="mt-10">
              {product.soldOut ? (
                <>
                  <button
                    type="button"
                    disabled
                    aria-describedby="cart-note"
                    className={`${buttonStyles.base} w-full cursor-not-allowed bg-sand text-ink`}
                  >
                    {placeholder.soldOut}
                  </button>
                  <p id="cart-note" className="mt-3 text-center text-xs text-ink-soft">
                    {placeholder.soldOutNote}
                  </p>
                </>
              ) : product.price !== null ? (
                <AddToCartButton productId={product.id} />
              ) : (
                <>
                  <button
                type="button"
                    disabled
                    aria-describedby="cart-note"
                    className={`${buttonStyles.base} w-full cursor-not-allowed bg-sand text-ink`}
                  >
                    <CartIcon className="size-5" />
                    カートに入れる
                  </button>
                  <p id="cart-note" className="mt-3 text-center text-xs text-ink-soft">
                    {placeholder.notForSale}
                  </p>
                </>
              )}
            </div>

            <dl className="mt-10 border-t border-sand text-sm">
              {["素材", "サイズ"].map((term) => (
                <div
                  key={term}
                  className="grid grid-cols-3 gap-4 border-b border-sand py-4"
                >
                  <dt className="font-medium">{term}</dt>
                  <dd className="col-span-2 text-ink-soft">{placeholder.detail}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 text-sm">
              <Link
                href="/legal/shipping-returns"
                className="inline-flex min-h-tap items-center text-clay underline underline-offset-4"
              >
                送料・返品について
              </Link>
            </p>
          </div>
        </article>

        {/*
          着用イメージ（AI 生成）: 商品写真（実物）とは別枠。写真がない商品では欄ごと出さない
          1 枚なら中央に、2 枚以上ならスマートフォンで 2 列・広い画面で 3 列に並べる。
        */}
        {product.wearImages.length > 0 ? (
          <section
            aria-labelledby="wear-title"
            className="pt-section lg:pt-section-lg"
          >
            <SectionHeading
              id="wear-title"
              eyebrow={wearSection.eyebrow}
              title={wearSection.title}
            />
            <ul
              className={
                product.wearImages.length === 1
                  ? "mx-auto mt-10 max-w-sm md:mt-14"
                  : "mt-10 grid grid-cols-2 gap-4 md:mt-14 md:grid-cols-3 md:gap-6"
              }
            >
              {product.wearImages.map((image, index) => (
                <li key={image.src} data-reveal="photo">
                  <div className="isolate overflow-hidden rounded-photo bg-beige shadow-soft">
                    <Image
                      src={image.src}
                      alt={
                        product.wearImages.length === 1
                          ? `${product.name}の${wearSection.title}`
                          : `${product.name}の${wearSection.title}（${index + 1}）`
                      }
                      width={image.width}
                      height={image.height}
                      sizes={
                        product.wearImages.length === 1
                          ? "(min-width: 640px) 384px, 100vw"
                          : "(min-width: 1152px) 340px, (min-width: 768px) 31vw, 46vw"
                      }
                      className="h-auto w-full"
                    />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-center text-xs text-ink-soft">
              {wearSection.note}
            </p>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section
            aria-labelledby="related-title"
            className="pt-section lg:pt-section-lg"
          >
            <SectionHeading
              id="related-title"
              eyebrow="Related"
              title={`${label}のほかの商品`}
            />
            <div className="mt-10 md:mt-14">
              {/* ほかの商品の写真は移動させない（product-transition.ts） */}
              <ProductGrid products={related} morph={false} />
            </div>
          </section>
        ) : null}
      </Container>
    </PageTransition>
  );
}
