import Link from "next/link";
import { mainNav } from "@/data/site";
import { CartCount } from "./CartCount";
import { HeaderShell } from "./HeaderShell";
import { CartIcon } from "./icons";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

/**
 * 共通ヘッダー
 * スマートフォン: 左にメニューボタン、中央にロゴ、右にカート
 * 広い画面: 左にロゴ、中央にナビ、右にカート
 * スクロールでの出し入れは HeaderShell（クライアントコンポーネント）が受け持つ。
 */
export function Header() {
  return (
    <HeaderShell className="sticky top-0 z-40 border-b border-sand bg-kinari">
      <div className="relative mx-auto grid h-header max-w-page grid-cols-3 items-center px-gutter lg:flex lg:justify-between lg:gap-8 lg:px-gutter-lg">
        <div className="lg:hidden">
          <MobileMenu />
        </div>

        <Logo className="justify-self-center" />

        <nav aria-label="メインメニュー" className="hidden lg:block">
          <ul className="flex items-center justify-center gap-6 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-tap items-center transition-colors duration-500 ease-reveal hover:text-clay"
                >
                  {/* ホバーで下線が左から引かれる（globals.css の link-line） */}
                  <span className="link-line link-line-loose">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          href="/cart"
          className="relative -mr-2 inline-flex size-tap items-center justify-center justify-self-end rounded-full text-ink transition-colors hover:bg-beige"
        >
          <span className="sr-only">カートを見る</span>
          <CartIcon className="size-6" />
          <CartCount />
        </Link>
      </div>
    </HeaderShell>
  );
}
