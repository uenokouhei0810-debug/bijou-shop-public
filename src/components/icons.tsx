/*
 * 線画のアイコン（装飾扱い。意味はボタンやリンク側のラベルで伝える）
 * 色は currentColor なので、親の文字色に従う。
 */

type IconProps = {
  className?: string;
};

const baseProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** カート（かご） */
export function CartIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M4.5 9h15l-1.4 9.2a2 2 0 0 1-2 1.8H7.9a2 2 0 0 1-2-1.8L4.5 9Z" />
      <path d="M8.5 9a3.5 3.5 0 0 1 7 0" />
    </svg>
  );
}

/** メニュー（三本線） */
export function MenuIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/** 閉じる */
export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/** 右向きの矢印 */
export function ArrowIcon({ className }: IconProps) {
  return (
    <svg {...baseProps} className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
