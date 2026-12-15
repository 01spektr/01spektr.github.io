import { createFileRoute } from "@tanstack/react-router";
import { TermsPage, termsHead } from "@/features/site-info/legal-pages";

export const Route = createFileRoute("/ru_/terms")({
  component: TermsPage,
  head: () => termsHead("ru"),
});
