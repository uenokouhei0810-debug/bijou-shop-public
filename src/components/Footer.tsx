import Link from "next/link";
import { legalNav, mainNav, site } from "@/data/site";
import { Logo } from "./Logo";

/** 共通フッター（商品ナビと法的ページへのリンク） */
export function Footer() {
  return (
    <footer className="mt-section border-t border-sand bg-beige lg:mt-section-lg">
      <div className="mx-auto max-w-page px-gutter py-14 lg:px-gutter-lg lg:py-16">
        <div className="grid gap-10 md:grid-cols-4 md:gap-12">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-1 text-sm text-ink-soft">{site.tagline}</p>
            <p
              lang="en"
              className="mt-6 font-script text-2xl leading-snug text-balance text-clay"
            >
              {site.cardMessage}
            </p>
            {site.instagramUrl && (
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-tap items-center text-sm"
              >
                <span className="link-line">Instagram</span>
              </a>
            )}
          </div>

          <nav aria-label="商品カテゴリ">
            <h2 className="text-sm font-bold">商品</h2>
            <ul className="mt-2 text-sm">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-tap items-center"
                  >
                    <span className="link-line">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="ご利用案内">
            <h2 className="text-sm font-bold">ご利用案内</h2>
            <ul className="mt-2 text-sm">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-tap items-center"
                  >
                    <span className="link-line">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="mt-12 border-t border-sand pt-6 text-xs text-ink-soft">
          <small className="text-xs">&copy; {site.name}</small>
        </p>
      </div>
    </footer>
  );
}
