import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon } from "./icons";

/**
 * ボタンの見た目（リンクとボタンで共用する）
 * 押したときにわずかに縮む（タッチでも効く）。色の変化は今のまま、時間とイージングだけそろえる。
 * group/button: 中の矢印をホバー・フォーカスで少し右へ動かすための目印。
 */
export const buttonStyles = {
  base: "group/button inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-8 py-3 text-sm font-medium tracking-widest transition duration-300 ease-reveal active:scale-97",
  /** 主ボタン: ココアブラウンの面に生成りの文字 */
  primary: "bg-cocoa text-kinari hover:bg-ink",
  /** 副ボタン: 枠線だけ */
  outline: "border border-cocoa text-ink hover:bg-beige",
} as const;

/** ページ移動に使う、ボタンの見た目をしたリンク */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline";
  /** 右向きの矢印を添えるか */
  arrow?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      // 主ボタンは、パソコンのカーソルに少し吸い寄せられる（CustomCursor）
      data-cursor={variant === "primary" ? "magnet" : undefined}
      className={`${buttonStyles.base} ${buttonStyles[variant]} ${className}`}
    >
      {children}
      {arrow ? (
        <ArrowIcon className="size-4 transition-transform duration-700 ease-photo group-hover/button:translate-x-1 group-focus-visible/button:translate-x-1" />
      ) : null}
    </Link>
  );
}
