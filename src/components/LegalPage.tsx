import { placeholder, type LegalPageContent } from "@/data/site";
import { Breadcrumb } from "./Breadcrumb";
import { Container } from "./Container";
import { PageHeader } from "./PageHeader";
import { PageTransition } from "./PageTransition";

/**
 * 法的ページの共通レイアウト
 * 本文（src/data/legal.ts）が null の項目は「準備中」と表示する。
 * 文面は依頼主に確認して入れること。ここでは作らない。
 */
export function LegalPage({ content }: { content: LegalPageContent }) {
  const hasPending = content.items.some((item) => item.body === null);

  return (
    <PageTransition>
      <Container>
        <Breadcrumb items={[{ label: "ホーム", href: "/" }, { label: content.title }]} />
        <PageHeader title={content.title} />

        <div className="mx-auto max-w-prose">
          {hasPending && (
            <p className="rounded-card border border-dashed border-sand bg-paper px-6 py-4 text-center text-sm text-ink-soft">
              一部の項目は{placeholder.legal}
            </p>
          )}

          {content.lead && (
            <p className="mt-10 text-sm leading-relaxed text-ink-soft">{content.lead}</p>
          )}

          <dl className="mt-10 border-t border-sand">
            {content.items.map((item) => (
              <div
                key={item.label}
                className="grid gap-1 border-b border-sand py-5 md:grid-cols-3 md:gap-6"
              >
                <dt className="text-sm font-medium">{item.label}</dt>
                <dd className="space-y-3 text-sm leading-relaxed text-ink-soft md:col-span-2">
                  {item.body === null
                    ? placeholder.detail
                    : item.body
                        .split("\n")
                        .map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </PageTransition>
  );
}
