import type { ReactNode } from "react";

/**
 * 下層ページの見出し（h1）。英字のあしらいを上に添えられる
 * いつも画面の上にあるので、スクロールではなくページを開いたときに動かす（CSS だけ）。
 * 英字は左から書かれ、日本語の見出しと補足は少し遅れてせり上がる。
 */
export function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  /** 見出しの下に置く補足 */
  children?: ReactNode;
}) {
  return (
    <div className="pt-12 pb-10 text-center lg:pt-20 lg:pb-14">
      {eyebrow ? (
        <p
          aria-hidden="true"
          lang="en"
          className="font-script text-5xl leading-none text-clay"
        >
          {/* 書かれていく範囲を文字の幅に合わせるため、inline-block で囲む */}
          <span className="inline-block motion-safe:animate-heading-write">
            {eyebrow}
          </span>
        </p>
      ) : null}
      <h1 className="mt-3 text-xl font-medium tracking-widest motion-safe:animate-heading-rise">
        {title}
      </h1>
      {children ? (
        <div className="mx-auto mt-4 max-w-prose text-sm text-ink-soft motion-safe:animate-heading-rise">
          {children}
        </div>
      ) : null}
    </div>
  );
}
