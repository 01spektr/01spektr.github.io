import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage, privacyHead } from "@/features/site-info/legal-pages";

export const Route = createFileRoute("/ru_/privacy")({
  component: PrivacyPage,
  head: () => privacyHead("ru"),
});
