import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { legalPages } from "@/data/site";

export const metadata: Metadata = {
  title: legalPages.shippingReturns.title,
};

/** 送料・返品について（枠のみ。本文は準備中） */
export default function ShippingReturnsPage() {
  return <LegalPage content={legalPages.shippingReturns} />;
}
