"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { legalNav, mainNav } from "@/data/site";
import { CloseIcon, MenuIcon } from "./icons";

/**
 * スマートフォン用のメニュー（ボタンで開閉する）
 * 開閉は hidden 属性のまま、ふわっと下に開き、中のリンクを少しずつずらして出す（globals.css の menu-panel）。
 * ボタンの三本線と × は、重ねて置いてやわらかく切り替える。
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  // Esc キーで閉じられるようにする
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="group -ml-2 inline-flex size-tap items-center justify-center rounded-full text-ink transition-colors hover:bg-beige"
      >
        <span className="sr-only">
          {open ? "メニューを閉じる" : "メニューを開く"}
        </span>
        <span aria-hidden="true" className="relative size-6">
          <MenuIcon className="absolute inset-0 size-6 transition duration-500 ease-reveal group-aria-expanded:scale-75 group-aria-expanded:rotate-45 group-aria-expanded:opacity-0" />
          <CloseIcon className="absolute inset-0 size-6 scale-75 -rotate-45 opacity-0 transition duration-500 ease-reveal group-aria-expanded:scale-100 group-aria-expanded:rotate-0 group-aria-expanded:opacity-100" />
        </span>
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="menu-panel absolute inset-x-0 top-full max-h-menu-max overflow-y-auto border-t border-sand bg-kinari shadow-soft"
      >
        <nav aria-label="メニュー" className="px-gutter py-6">
          <ul>
            {mainNav.map((item) => (
              <li key={item.href} className="border-b border-sand">
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex min-h-tap items-center py-3 text-base"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6">
            {legalNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="flex min-h-tap items-center text-sm text-ink-soft"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
