import type { ReactNode } from "react";

/** ページ本文の幅と左右の余白をそろえる入れ物 */
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-page px-gutter lg:px-gutter-lg ${className}`}>
      {children}
    </div>
  );
}
