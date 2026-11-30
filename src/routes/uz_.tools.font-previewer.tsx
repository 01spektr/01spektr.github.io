import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { fontPreviewerHead } from "@/features/font-previewer/seo";

const FontPreviewerPage = lazy(() =>
  import("@/features/font-previewer").then((module) => ({
    default: module.FontPreviewerPage,
  })),
);

export const Route = createFileRoute("/uz_/tools/font-previewer")({
  component: FontPreviewerUzRoute,
  head: () => fontPreviewerHead("uz"),
});

function FontPreviewerUzRoute() {
  return (
    <Suspense fallback={<Skeleton className="h-[40rem] w-full" />}>
      <FontPreviewerPage />
    </Suspense>
  );
}
