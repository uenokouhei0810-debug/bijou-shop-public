import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

/*
 * SNS でシェアされたときのカード画像（OGP 画像）の共通の描き方
 *
 * LINE・Instagram・X などで URL を貼ったときに出る 1200×630 の画像。
 * 左に写真、右にロゴを置く。文字は入れない（日本語フォントの読み込みが要らず、文言を作らずに済む）。
 * 色は globals.css のテーマと同じ値（生成り・ベージュ）。
 */

export const shareImageSize = { width: 1200, height: 630 };
export const shareImageContentType = "image/png";

/** テーマの色（globals.css の --color-kinari / --color-beige と同じ値） */
const colors = { kinari: "#f7f2e9", beige: "#ebe1d0" };

/** public/ にある画像を、画像の描画に渡せる data URL にする */
async function publicImage(src: string): Promise<string> {
  const data = await readFile(join(process.cwd(), "public", src));
  return `data:image/png;base64,${data.toString("base64")}`;
}

/** 写真（public/ からのパス）を 1 枚載せたカード画像を作る */
export async function renderShareImage(photoSrc: string): Promise<ImageResponse> {
  const [photo, logo] = await Promise.all([
    publicImage(photoSrc),
    publicImage(site.logo.src),
  ]);

  // 写真は 3:4 の枠に収め、はみ出した部分は切り取る
  const photoBox = { width: 413, height: 550 };
  const logoWidth = 340;
  const logoHeight = Math.round((logoWidth * site.logo.height) / site.logo.width);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: 40,
          background: colors.kinari,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 画像の描画（ImageResponse）では next/image を使えない */}
        <img
          src={photo}
          alt=""
          width={photoBox.width}
          height={photoBox.height}
          style={{
            objectFit: "cover",
            borderRadius: 28,
            background: colors.beige,
          }}
        />
        <div
          style={{
            flex: 1,
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- 同上 */}
          <img src={logo} alt="" width={logoWidth} height={logoHeight} />
        </div>
      </div>
    ),
    shareImageSize,
  );
}
