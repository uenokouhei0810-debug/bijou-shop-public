import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { CartView } from "./CartView";

export const metadata: Metadata = {
  title: "カート",
};

/**
 * カートページ
 * 中身はブラウザの localStorage にあるので、一覧・数量変更・購入手続きは CartView（クライアント側）で行う。
 */
export default function CartPage() {
  return (
    <PageTransition>
      <Container>
        <Breadcrumb items={[{ label: "ホーム", href: "/" }, { label: "カート" }]} />
        <PageHeader eyebrow="Cart" title="カート" />
        <CartView />
      </Container>
    </PageTransition>
  );
}
