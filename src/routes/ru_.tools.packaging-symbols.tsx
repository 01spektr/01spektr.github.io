import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { packagingSymbolsHead } from "@/features/packaging-symbols/seo";

const PackagingSymbolsTool = lazy(() =>
  import("@/features/packaging-symbols").then((module) => ({
    default: module.PackagingSymbolsTool,
  })),
);

export const Route = createFileRoute("/ru_/tools/packaging-symbols")({
  component: PackagingSymbolsRuRoute,
  head: () => packagingSymbolsHead("ru"),
});

function PackagingSymbolsRuRoute() {
  return (
    <Suspense fallback={<Skeleton className="h-[40rem] w-full" />}>
      <PackagingSymbolsTool />
    </Suspense>
  );
}
