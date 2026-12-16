import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Sacramento, Zen_Maru_Gothic } from "next/font/google";
import { CustomCursor } from "@/components/CustomCursor";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RevealObserver } from "@/components/RevealObserver";
import { site } from "@/data/site";
import { openGraph } from "@/lib/seo";
import "./globals.css";

// 本文用: 丸みのある日本語フォント（globals.css の --font-sans から参照する）
const zenMaruGothic = Zen_Maru_Gothic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-zen-maru",
});

// ロゴ・英字のあしらい用: 手書き風の欧文フォント（--font-script から参照する）
const sacramento = Sacramento({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sacramento",
});

export const metadata: Metadata = {
  // シェア用画像などの URL の起点（公開先の URL）
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}｜${site.tagline}`,
    template: `%s｜${site.name}`,
  },
  description: site.description,
  // SNS でシェアされたときのカード。画像は app/opengraph-image.tsx
  openGraph: openGraph(),
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // data-scroll-behavior: ページ移動のときだけ、なめらかなスクロールを止めて先頭へすぐ戻す（Next.js 16）。
  // 止めないと、ページの下のほうから移動したときに、移動先がヘッダーの高さ分ずれてパンくずが隠れる。
  return (
    <html
      lang="ja"
      data-scroll-behavior="smooth"
      className={`${zenMaruGothic.variable} ${sacramento.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-cocoa focus:px-5 focus:py-3 focus:text-sm focus:text-kinari"
        >
          本文へ移動
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        {/* スクロールで画面に入ったときの出現（data-reveal の付いた要素を監視する） */}
        <RevealObserver />
        {/* パソコンのマウス操作のときだけ出すカーソル「糸とビーズ」 */}
        <CustomCursor />
        {/* アクセス解析（Vercel Web Analytics。Cookie を使わない。開発中は送らない） */}
        <Analytics />
      </body>
    </html>
  );
}
