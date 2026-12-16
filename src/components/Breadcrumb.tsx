import Link from "next/link";

export type Crumb = {
  label: string;
  /** 現在のページには href を付けない */
  href?: string;
};

/** パンくずリスト */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="パンくずリスト" className="pt-4 text-xs text-ink-soft">
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-x-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link
                href={item.href}
                className="inline-flex min-h-tap items-center"
              >
                {/* ホバーで下線が左から引かれる（globals.css の link-line） */}
                <span className="link-line">{item.label}</span>
              </Link>
            ) : (
              <span aria-current="page" className="inline-flex min-h-tap items-center">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
