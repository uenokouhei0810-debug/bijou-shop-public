import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { buttonStyles } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "お問い合わせ",
};

/**
 * お問い合わせページ
 *
 * 送信フォームは置かず、メールアプリを開くボタンにしている（メール送信サービスの登録が要らない）。
 * Instagram のリンクは site.instagramUrl が入ったときだけ出す。
 * 文言は仮（返信までの日数などは依頼主に確認するまで書かない）。
 */
export default function ContactPage() {
  const mailto = `mailto:${site.contactEmail}?subject=${encodeURIComponent(
    `【${site.name}】お問い合わせ`,
  )}`;

  return (
    <PageTransition>
      <Container>
        <Breadcrumb items={[{ label: "ホーム", href: "/" }, { label: "お問い合わせ" }]} />
        <PageHeader eyebrow="Contact" title="お問い合わせ" />

        <div className="mx-auto max-w-prose text-center">
          {/* 文言は仮 */}
          <p className="text-sm leading-relaxed text-ink-soft">
            商品やご注文についてのご質問は、メールでお問い合わせください。
          </p>

          <div className="mt-10 rounded-card border border-sand bg-paper px-6 py-10">
            <h2 className="text-sm font-bold">メールでのお問い合わせ</h2>
            <p className="mt-3 text-sm break-all text-ink-soft">{site.contactEmail}</p>
            <a
              href={mailto}
              data-cursor="magnet"
              className={`${buttonStyles.base} ${buttonStyles.primary} mt-6`}
            >
              メールを送る
            </a>
          </div>

          {site.instagramUrl && (
            <div className="mt-6 rounded-card border border-sand bg-paper px-6 py-10">
              <h2 className="text-sm font-bold">Instagram</h2>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonStyles.base} ${buttonStyles.outline} mt-6`}
              >
                Instagram を見る
              </a>
            </div>
          )}
        </div>
      </Container>
    </PageTransition>
  );
}
