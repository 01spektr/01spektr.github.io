import { createFileRoute } from "@tanstack/react-router";
import { TermsPage, termsHead } from "@/features/site-info/legal-pages";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => termsHead("en"),
});
