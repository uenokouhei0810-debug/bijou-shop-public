import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { ArrowIcon } from "@/components/icons";
import { Opening } from "@/components/Opening";
import { PageTransition } from "@/components/PageTransition";
import { ProductGrid } from "@/components/ProductGrid";
import { SectionHeading } from "@/components/SectionHeading";
import {
  categories,
  findProduct,
  products,
  productsInCategory,
  type Product,
} from "@/data/products";
import { home, placeholder, site } from "@/data/site";

/** トップページ */
export default function HomePage() {
  const heroProduct = findProduct(home.hero.productId);
  const aboutProduct = findProduct(home.about.productId);
  const featuredProducts = products.filter((product) => product.featured);
  const galleryProducts = home.gallery.productIds
    .map((id) => findProduct(id))
    .filter((product): product is Product => product !== undefined);

  return (
    <PageTransition>
      {/* トップを開いたときのオープニング（セッション中 1 回だけ。ロゴとサンクスカードの英文） */}
      <Opening />

      {/*
        ファーストビュー: 大きな手書きロゴ + 一文 + 写真 1 枚だけ（Locomotive の構成を参考にした）
        開いたときの動き（CSS だけ）: ロゴが左から書かれる → 一文がせり上がる → スクロール誘導。
        写真は隠さず、枠の中でわずかに拡大した状態から等倍に落ち着くだけ。
        オープニングを見せている間は、data-hero の中の動きを止めておく（globals.css）。
        スマートフォン: ロゴ → 一文 → 写真（右寄せ）→ スクロール誘導の 1 列
        広い画面: 左にロゴと一文、その下にスクロール誘導。右に写真。画面の高さいっぱいに置く
      */}
      <section aria-labelledby="hero-title" data-hero="">
        <Container className="grid gap-y-10 pt-8 pb-2 lg:min-h-[calc(100svh-var(--spacing-header))] lg:grid-cols-12 lg:grid-rows-[1fr_auto] lg:gap-x-12 lg:gap-y-8 lg:pt-8 lg:pb-12">
          <h1 id="hero-title" className="lg:col-span-8 lg:self-end">
            <Image
              src={site.logo.src}
              alt={site.name}
              width={site.logo.width}
              height={site.logo.height}
              sizes="(min-width: 1024px) 720px, 90vw"
              loading="eager"
              fetchPriority="high"
              // 画面の幅いっぱい。ただし、ロゴ・一文・「商品を見る」までが画面の高さに収まるよう、
              // 高さに合わせて縮める（ロゴの高さ ≒ 幅 × 0.8。22rem はヘッダー・余白・一文・ボタンの分）。
              // 画面がかなり低いときは 20rem より小さくせず、スクロールしてもらう
              className="h-auto w-full max-w-[min(100%,max(20rem,calc(125svh-22rem)))] motion-safe:animate-intro-logo"
            />
            {/* 2 つに分けた一文を、それぞれ途中で折り返さないように並べる */}
            <span className="mt-6 block text-base leading-relaxed font-medium tracking-wider motion-safe:animate-intro-tagline sm:text-lg lg:mt-6 lg:text-xl">
              {home.hero.leadLines.map((line) => (
                <span key={line} className="inline-block">
                  {line}
                </span>
              ))}
            </span>
          </h1>

          {heroProduct ? (
            // isolate: Safari で拡大中に角丸から写真がはみ出さないようにする
            // 広い画面では、写真の高さが「画面 − ヘッダー − 上下の余白」を超えないよう幅に上限を付ける（縦横比 3:4 のまま縮む）
            <div className="ml-auto w-4/5 max-w-sm isolate overflow-hidden rounded-photo shadow-lift sm:w-3/5 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:w-full lg:max-w-[calc((100svh-var(--spacing-header)-6rem)*0.75)] lg:self-end">
              <Image
                src={heroProduct.image.src}
                alt={heroProduct.name}
                width={heroProduct.image.width}
                height={heroProduct.image.height}
                sizes="(min-width: 1152px) 340px, (min-width: 1024px) 30vw, (min-width: 640px) 60vw, 80vw"
                loading="eager"
                fetchPriority="high"
                className="h-auto w-full motion-safe:animate-intro-photo"
              />
            </div>
          ) : null}

          {/* 目立たないスクロール誘導（おすすめ商品の欄へ移る） */}
          <div className="motion-safe:animate-intro-cta lg:col-span-8 lg:row-start-2">
            <a
              href="#featured-title"
              className="group inline-flex min-h-tap items-center gap-4 text-xs tracking-widest text-ink-soft transition-colors duration-500 ease-reveal hover:text-clay"
            >
              <span
                aria-hidden="true"
                className="relative block h-10 w-px overflow-hidden bg-sand"
              >
                <span className="absolute inset-x-0 top-0 h-1/2 bg-clay motion-safe:animate-scroll-cue" />
              </span>
              {home.hero.cta}
            </a>
          </div>
        </Container>
      </section>

      {/* ブランド紹介（紹介文は依頼主の原文。site.ts を参照） */}
      <section
        aria-labelledby="about-title"
        className="mt-section bg-beige py-section lg:mt-section-lg lg:py-section-lg"
      >
        <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          {aboutProduct ? (
            // 外側: 広い画面でのゆるやかな視差 / 内側: 画面に入ったときの出現（写真は枠の中で落ち着く）
            <div data-parallax="soft">
              <div
                data-reveal="photo"
                className="isolate overflow-hidden rounded-photo shadow-soft"
              >
                <Image
                  src={aboutProduct.image.src}
                  alt={aboutProduct.name}
                  width={aboutProduct.image.width}
                  height={aboutProduct.image.height}
                  sizes="(min-width: 1152px) 520px, (min-width: 768px) 45vw, 100vw"
                  className="h-auto w-full"
                />
              </div>
            </div>
          ) : null}
          <div>
            <SectionHeading
              id="about-title"
              eyebrow={home.about.eyebrow}
              title={home.about.title}
              align="left"
            />
            {home.about.body ? (
              <p className="mt-8 whitespace-pre-line">{home.about.body}</p>
            ) : (
              <p className="mt-8 rounded-card border border-dashed border-sand bg-paper px-6 py-5 text-sm text-ink-soft">
                {placeholder.about}
              </p>
            )}
          </div>
        </Container>
      </section>

      {/* 2 本柱（天然石 / 奇跡のメダイ）: 見出しと紹介文の抜き出し、写真 3 枚 */}
      {home.pillars.map((pillar) => (
        <section
          key={pillar.id}
          aria-labelledby={`${pillar.id}-title`}
          className="pt-section lg:pt-section-lg"
        >
          <Container>
            <SectionHeading
              id={`${pillar.id}-title`}
              eyebrow={pillar.eyebrow}
              title={pillar.title}
            />
            <p className="mx-auto mt-6 max-w-prose text-center text-sm text-balance text-ink-soft md:text-base">
              {pillar.lead}
            </p>
            {/* スマートフォンでは 1 枚目を大きく、残りを 2 列に。広い画面では 3 列 */}
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-14 md:grid-cols-3 md:gap-x-6">
              {pillar.photos.map((photo, index) => (
                <li
                  key={photo.src}
                  data-reveal="photo"
                  className={index === 0 ? "col-span-2 md:col-span-1" : ""}
                >
                  {/* 広い画面での視差は写真と添え書きをいっしょに動かす（真ん中の列は少し大きく） */}
                  <figure data-parallax={index === 1 ? "deep" : "soft"}>
                    <div className="isolate overflow-hidden rounded-photo bg-beige shadow-soft">
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        sizes={
                          index === 0
                            ? "(min-width: 1152px) 340px, (min-width: 768px) 31vw, 100vw"
                            : "(min-width: 1152px) 340px, (min-width: 768px) 31vw, 46vw"
                        }
                        className="h-auto w-full"
                      />
                    </div>
                    <figcaption className="mt-3 text-center text-sm text-ink-soft">
                      {photo.caption}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ))}

      {/* カテゴリ導線 */}
      <section
        aria-labelledby="category-title"
        className="pt-section lg:pt-section-lg"
      >
        <Container>
          <SectionHeading
            id="category-title"
            eyebrow={home.category.eyebrow}
            title={home.category.title}
          />
          <ul className="mt-10 grid gap-3 md:mt-14 md:grid-cols-3 md:gap-6">
            {categories.map((category) => {
              // カテゴリの代表写真は、そのカテゴリの先頭の商品を使う
              const sample = productsInCategory(category.id)[0];
              return (
                <li key={category.id} data-reveal="photo">
                  <Link
                    href={`/products/category/${category.id}`}
                    className="group flex items-center gap-4 rounded-card border border-sand bg-paper p-3 transition-colors duration-500 ease-reveal hover:border-cocoa md:flex-col md:gap-5 md:border-transparent md:bg-transparent md:p-0 md:hover:border-transparent"
                  >
                    {sample ? (
                      <span className="relative isolate block size-16 shrink-0 overflow-hidden rounded-full bg-beige shadow-soft md:aspect-square md:size-auto md:w-full">
                        <Image
                          src={sample.image.src}
                          alt={sample.name}
                          fill
                          sizes="(min-width: 1152px) 200px, (min-width: 768px) 18vw, 64px"
                          className="object-cover transition-transform duration-1000 ease-photo group-hover:scale-105"
                        />
                      </span>
                    ) : null}
                    <span className="flex-1 text-sm font-medium underline-offset-4 group-hover:underline md:text-center">
                      {category.label}
                    </span>
                    <ArrowIcon className="mr-2 size-4 text-ink-soft md:hidden" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* おすすめ商品 */}
      <section
        aria-labelledby="featured-title"
        className="pt-section lg:pt-section-lg"
      >
        <Container>
          <SectionHeading
            id="featured-title"
            eyebrow={home.featured.eyebrow}
            title={home.featured.title}
          />
          <div className="mt-10 md:mt-14">
            <ProductGrid products={featuredProducts} />
          </div>
          <div className="mt-12 text-center">
            <ButtonLink href="/products" variant="outline" arrow>
              {home.featured.more}
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/*
        ギャラリー: 写真をそのままの縦横比で並べる
        CSS columns の中は Safari で transform が崩れやすいので、出現は不透明度だけにする。
      */}
      <section
        aria-labelledby="gallery-title"
        className="pt-section lg:pt-section-lg"
      >
        <Container>
          <SectionHeading
            id="gallery-title"
            eyebrow={home.gallery.eyebrow}
            title={home.gallery.title}
          />
          <ul className="mt-10 columns-2 gap-4 md:mt-14 md:columns-3 md:gap-6">
            {galleryProducts.map((product) => (
              <li
                key={product.id}
                data-reveal="fade"
                className="mb-4 break-inside-avoid md:mb-6"
              >
                <Link
                  href={`/products/${product.id}`}
                  className="group block isolate overflow-hidden rounded-photo bg-beige shadow-soft"
                >
                  <Image
                    src={product.image.src}
                    alt={product.name}
                    width={product.image.width}
                    height={product.image.height}
                    sizes="(min-width: 1152px) 340px, (min-width: 768px) 31vw, 46vw"
                    className="h-auto w-full transition-transform duration-1000 ease-photo group-hover:scale-105"
                  />
                </Link>
              </li>
            ))}
            {/* 商品データに結び付けていない写真（リンクなし） */}
            {home.gallery.photos.map((photo) => (
              <li
                key={photo.src}
                data-reveal="fade"
                className="mb-4 break-inside-avoid md:mb-6"
              >
                <div className="overflow-hidden rounded-photo bg-beige shadow-soft">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(min-width: 1152px) 340px, (min-width: 768px) 31vw, 46vw"
                    className="h-auto w-full"
                  />
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </PageTransition>
  );
}
