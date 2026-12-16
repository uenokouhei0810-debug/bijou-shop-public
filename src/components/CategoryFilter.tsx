import Link from "next/link";
import { categories, type CategoryId } from "@/data/products";
import { CATEGORY_FILTER_TRANSITION } from "./PageTransition";

/**
 * カテゴリの絞り込み（一覧ページ上部）
 * それぞれ別の URL を持つリンクなので、JavaScript なしでも動く。
 * 切り替えは同じ場所での入れ替えとして、上下に動かさず重ねて切り替える（PageTransition）。
 */
export function CategoryFilter({ current }: { current: CategoryId | null }) {
  const items: { href: string; label: string; active: boolean }[] = [
    { href: "/products", label: "すべて", active: current === null },
    ...categories.map((category) => ({
      href: `/products/category/${category.id}`,
      label: category.label,
      active: current === category.id,
    })),
  ];

  return (
    <nav aria-label="カテゴリで絞り込む">
      <ul className="flex flex-wrap justify-center gap-2 md:gap-3">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              transitionTypes={[CATEGORY_FILTER_TRANSITION]}
              aria-current={item.active ? "page" : undefined}
              className={`inline-flex min-h-tap items-center rounded-full border px-5 text-sm transition-colors duration-500 ease-reveal ${
                item.active
                  ? "border-cocoa bg-cocoa text-kinari"
                  : "border-sand bg-paper text-ink hover:border-cocoa"
              }`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
