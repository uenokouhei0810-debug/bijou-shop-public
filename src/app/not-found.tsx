import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";

/** ページが見つからないときの画面 */
export default function NotFound() {
  return (
    <PageTransition>
      <Container>
        <PageHeader eyebrow="Not found" title="ページが見つかりません">
          <p>お探しのページは、移動または削除された可能性があります。</p>
        </PageHeader>
        <div className="text-center">
          <ButtonLink href="/products" arrow>
            商品を見る
          </ButtonLink>
        </div>
      </Container>
    </PageTransition>
  );
}
