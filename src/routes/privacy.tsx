import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage, privacyHead } from "@/features/site-info/legal-pages";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
  head: () => privacyHead("en"),
});
