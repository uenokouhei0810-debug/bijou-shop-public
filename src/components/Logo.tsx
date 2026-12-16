import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";

/** ブランドロゴ（依頼主の台紙の手書きロゴを画像にしたもの）。トップページへ戻る */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} トップページ`}
      className={`inline-flex min-h-tap items-center ${className}`}
    >
      <Image
        src={site.logo.src}
        alt={site.name}
        width={site.logo.width}
        height={site.logo.height}
        sizes="64px"
        className="h-12 w-auto"
      />
    </Link>
  );
}
