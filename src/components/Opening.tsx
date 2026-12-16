import Image from "next/image";
import { site } from "@/data/site";

/** セッション中に一度見せたことを覚えておく sessionStorage のキー */
const SEEN_KEY = "bijou-opening-seen";
/** フェードインして見せておく時間（ms）。このあと LEAVE_MS かけて消える */
const HOLD_MS = 2000;
/** フェードアウトの時間（ms）。globals.css の --opening-leave と合わせる */
const LEAVE_MS = 700;

/*
 * オープニングの進行（React を待たずに動くよう、HTML を読み込んだその場で実行する）
 * - トップページを直接開いたとき（再読み込みを含む）だけ動く。サイト内の移動では動かない
 * - セッション中 1 回だけ（タブを閉じるまで）。動きを減らす設定では出さない
 * - data-opening: "play"（表示中）→ "leaving"（フェードアウト中）→ 外す（非表示）
 * - クリック・タップ・Esc / Enter / スペースでスキップ
 */
const script = `(function(){
var el=document.getElementById("opening");
if(!el)return;
try{
if(sessionStorage.getItem("${SEEN_KEY}"))return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.setItem("${SEEN_KEY}","1");
}catch(e){return;}
el.setAttribute("data-opening","play");
var timer=setTimeout(leave,${HOLD_MS});
function leave(){
if(el.getAttribute("data-opening")!=="play")return;
clearTimeout(timer);
el.setAttribute("data-opening","leaving");
document.removeEventListener("keydown",onKey);
setTimeout(function(){el.removeAttribute("data-opening");},${LEAVE_MS});
}
function onKey(e){if(e.key==="Escape"||e.key==="Enter"||e.key===" ")leave();}
el.addEventListener("click",leave);
document.addEventListener("keydown",onKey);
})();`;

/**
 * トップページを開いたときのオープニング
 * 画面いっぱいに手書きロゴとサンクスカードの英文をフェードインで見せ、約 2.7 秒で消える。
 * 見た目は globals.css の「オープニング」の節。JS が動かないときは何も出さない。
 */
export function Opening() {
  return (
    <>
      {/* 中身はヒーローと重なる飾りなので、読み上げからは外す */}
      <div
        id="opening"
        aria-hidden="true"
        suppressHydrationWarning
        className="fixed inset-0 z-60 hidden cursor-pointer flex-col items-center justify-center gap-8 bg-kinari px-gutter print:hidden data-opening:flex"
      >
        <Image
          src={site.logo.src}
          alt=""
          width={site.logo.width}
          height={site.logo.height}
          sizes="320px"
          loading="eager"
          className="h-auto w-[min(56vw,18rem)] animate-opening-logo"
        />
        <p
          lang="en"
          className="max-w-xs text-center font-script text-3xl leading-snug text-balance text-clay animate-opening-message md:max-w-md md:text-4xl"
        >
          {site.cardMessage}
        </p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}
