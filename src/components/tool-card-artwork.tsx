import { iconByName } from "@/lib/icons";
import type { ToolDef } from "@/lib/tools/catalog";
import { toolAccent } from "@/lib/tools/visuals";
import "./tool-card-artwork.css";

const TOOL_ARTWORK_PATHS: Record<string, string> = {
  "packaging-symbols": "/visuals/tools/packaging-symbols.webp",
  "qr-generator": "/visuals/tools/qr-generator.webp",
  "color-palette": "/visuals/tools/color-palette.webp",
  "image-resize": "/visuals/tools/image-resize.webp",
  "barcode-generator": "/visuals/tools/barcode-generator.webp",
  "cmyk-convert": "/visuals/tools/cmyk-convert.webp",
  "customs-calculator": "/visuals/tools/customs-calculator.webp",
  "truck-fuel-calculator": "/visuals/tools/truck-fuel-calculator.webp",
  "math-solver": "/visuals/tools/math-solver.webp",
  "vat-calculator": "/visuals/tools/vat-calculator.webp",
  "loan-calculator": "/visuals/tools/loan-calculator.webp",
  "currency-rates": "/visuals/tools/currency-rates.webp",
  "smart-calendar": "/visuals/tools/smart-calendar.webp",
  "text-symbol-generator": "/visuals/tools/text-symbol-generator.webp",
  "world-timezones": "/visuals/tools/world-timezones.webp",
  "uuid-generator": "/visuals/tools/uuid-generator.webp",
  "roof-calculator": "/visuals/tools/roof-calculator.webp",
  "font-previewer": "/visuals/tools/font-previewer.webp",
};

export function ToolCardArtwork({ tool }: { tool: ToolDef }) {
  const artPath = TOOL_ARTWORK_PATHS[tool.id];
  if (artPath) {
    return (
      <div className="tool-artwork-3d">
        <img
          src={artPath}
          alt=""
          draggable={false}
          className="tool-artwork-3d__img"
        />
      </div>
    );
  }

  // Clean muted frosted-3D studio icon for upcoming ("Soon") tools on category pages
  const Icon = iconByName(tool.icon);
  const accent = toolAccent(tool.slug);
  return (
    <div className="tool-artwork-tile">
      <div className="tool-artwork-tile__stage is-muted">
        <Icon className="size-10" style={{ color: accent, opacity: 0.85 }} strokeWidth={1.75} />
      </div>
    </div>
  );
}
