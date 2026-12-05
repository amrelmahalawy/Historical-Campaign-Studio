import type { Metadata } from "next";
import { FixedPageView } from "@/components/fixed-page";
import { FIXED_PAGES } from "@/lib/fixed-pages";

export const metadata: Metadata = { title: FIXED_PAGES.rules.title };

export default function RulesPage() {
  return <FixedPageView page="rules" />;
}
