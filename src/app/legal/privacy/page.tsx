import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { legalPages } from "@/data/site";

export const metadata: Metadata = {
  title: legalPages.privacy.title,
};

/** プライバシーポリシー（枠のみ。本文は準備中） */
export default function PrivacyPage() {
  return <LegalPage content={legalPages.privacy} />;
}
