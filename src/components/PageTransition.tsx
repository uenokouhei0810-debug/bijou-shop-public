import { ViewTransition, type ReactNode } from "react";

/** カテゴリの絞り込みのリンクに付ける遷移の種類（その場での入れ替えとして扱う） */
export const CATEGORY_FILTER_TRANSITION = "category-filter";

/**
 * ページ単位の切り替えの動き（各 page.tsx で中身を包む）
 * 古い画面はすばやく消え、新しい画面は少し下からやわらかく現れる（globals.css の .page-enter / .page-exit）。
 * カテゴリの絞り込みは上下に動かさず、重ねて切り替えるだけにする（.page-swap-in / .page-swap-out）。
 * レイアウト（ヘッダー・フッター）は移動のたびに作り直されないので、ここではなく各ページに置く。
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ [CATEGORY_FILTER_TRANSITION]: "page-swap-in", default: "page-enter" }}
      exit={{ [CATEGORY_FILTER_TRANSITION]: "page-swap-out", default: "page-exit" }}
      default="none"
    >
      {/* 中身をひとまとまりで動かすための入れ物（レイアウトには影響しない） */}
      <div>{children}</div>
    </ViewTransition>
  );
}
