import { type ToolDef } from "@/lib/tools/catalog";
import { ToolPromoCard } from "@/components/tool-promo-card";

export function ToolCard({ tool }: { tool: ToolDef }) {
  return <ToolPromoCard tool={tool} />;
}
