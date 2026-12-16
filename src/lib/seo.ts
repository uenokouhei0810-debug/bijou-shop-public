import type { Metadata } from "next";
import { site } from "@/data/site";

/*
 * シェア時のカード（OGP）の文字情報
 *
 * ページで openGraph を指定すると、layout の openGraph はまるごと置き換わる（項目ごとには混ざらない）。
 * そのため、サイト名や言語などの共通の項目は、ここから毎回いっしょに渡す。
 * 画像は opengraph-image.tsx（ファイル）で別に付くので、ここでは扱わない。
 */
export function openGraph({
  title,
  description,
}: {
  /** カードに出す見出し（省略するとサイト名） */
  title?: string;
  description?: string;
} = {}): NonNullable<Metadata["openGraph"]> {
  return {
    type: "website",
    locale: "ja_JP",
    siteName: site.name,
    title: title ? `${title}｜${site.name}` : `${site.name}｜${site.tagline}`,
    description: description ?? site.description,
  };
}
