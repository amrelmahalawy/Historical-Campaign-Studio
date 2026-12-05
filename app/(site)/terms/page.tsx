import type { Metadata } from "next";
import { FixedPageView } from "@/components/fixed-page";
import { FIXED_PAGES } from "@/lib/fixed-pages";

export const metadata: Metadata = { title: FIXED_PAGES.terms.title };

export default function TermsPage() {
  return <FixedPageView page="terms" />;
}
