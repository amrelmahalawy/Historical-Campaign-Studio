import type { Metadata } from "next";
import { FixedPageView } from "@/components/fixed-page";
import { FIXED_PAGES } from "@/lib/fixed-pages";

export const metadata: Metadata = { title: FIXED_PAGES.privacy.title };

export default function PrivacyPage() {
  return <FixedPageView page="privacy" />;
}
