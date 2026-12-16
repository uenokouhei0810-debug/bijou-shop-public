import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { legalPages } from "@/data/site";

export const metadata: Metadata = {
  title: legalPages.tokushoho.title,
};

/** 特定商取引法に基づく表記（枠のみ。本文は準備中） */
export default function TokushohoPage() {
  return <LegalPage content={legalPages.tokushoho} />;
}
