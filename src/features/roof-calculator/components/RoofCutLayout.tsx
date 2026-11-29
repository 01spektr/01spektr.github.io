import React from "react";
import { fmt, type Geometry, type RoofInput } from "../model";
import type { calculateMaterials } from "../materials";

interface RoofCutLayoutProps {
  input: RoofInput;
  geometry: Geometry;
  materials: ReturnType<typeof calculateMaterials>;
  locale: "ru" | "en" | "uz";
}

export const RoofCutLayout: React.FC<RoofCutLayoutProps> = ({
  input,
  geometry,
  materials,
  locale,
}) => {
  const unitM = locale === "ru" ? "м" : "m";
  const copy = {
    ru: {
      title: "Карта раскроя листов по скатам",
      sheets: "листов",
      strips: "полос",
      overlapNote: "Пунктир — нахлёст листов",
    },
    uz: {
      title: "Nishablar bo‘yicha list joylashuvi",
      sheets: "list",
      strips: "qator",
      overlapNote: "Punktiр — listlar ustma-ust tushishi",
    },
    en: {
      title: "Sheet Cut Layout by Slope",
      sheets: "sheets",
      strips: "strips",
      overlapNote: "Dashed lines show sheet overlaps",
    },
  }[locale];

  const panelLayouts = geometry.panels.slice(0, 4).map((panel, idx) => {
    const xs = panel.points.map((p) => p[0]);
    const ys = panel.points.map((p) => p[1]);
    const maxW = Math.max(0.5, Math.max(...xs) - Math.min(...xs));
    const maxH = Math.max(0.5, Math.max(...ys) - Math.min(...ys));
    const layoutInfo = materials.layout[idx];

    const boxW = 210;
    const boxH = 128;
    const scale = Math.min((boxW - 24) / maxW, (boxH - 24) / maxH);
    const ox = (boxW - maxW * scale) / 2;
    const oy = boxH - 12;

    const toSvg = (pt: [number, number]): [number, number] => [
      ox + pt[0] * scale,
      oy - pt[1] * scale,
    ];

    const polyPoints = panel.points.map((pt) => toSvg(pt).join(",")).join(" ");

    const cols = Math.max(1, layoutInfo?.columns ?? 1);
    const stepY = Math.max(0.1, input.sheetLength - input.overlap);

    return {
      panel,
      layoutInfo,
      maxW,
      maxH,
      boxW,
      boxH,
      ox,
      oy,
      scale,
      polyPoints,
      cols,
      stepY,
    };
  });

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">{copy.title}</span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{copy.overlapNote}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {panelLayouts.map((item, idx) => {
          const clipId = `rc-clip-${idx}`;
          const rowCount = Math.max(1, Math.ceil(item.maxH / item.stepY));
          return (
            <div
              key={item.panel.name}
              className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0f172a] p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {item.panel.name}
                </span>
                <span className="font-mono text-[#2563eb] dark:text-blue-400 font-semibold">
                  {item.layoutInfo?.sheets ?? 0} {copy.sheets} · {item.cols} {copy.strips}
                </span>
              </div>

              <svg
                viewBox={`0 0 ${item.boxW} ${item.boxH}`}
                className="w-full h-32 block"
                aria-label={item.panel.name}
              >
                <defs>
                  <clipPath id={clipId}>
                    <polygon points={item.polyPoints} />
                  </clipPath>
                </defs>

                {/* Base slope fill tinted with roof color */}
                <polygon
                  points={item.polyPoints}
                  fill={input.roofColor}
                  fillOpacity={0.14}
                  stroke={input.roofColor}
                  strokeWidth={1.6}
                />

                {/* Sheet grid clipped cleanly to slope polygon */}
                <g clipPath={`url(#${clipId})`}>
                  {Array.from({ length: item.cols }, (_, c) => {
                    const xPx = item.ox + c * input.sheetWidth * item.scale;
                    const wPx = input.sheetWidth * item.scale;
                    return (
                      <g key={c}>
                        <rect
                          x={xPx}
                          y={0}
                          width={wPx}
                          height={item.boxH}
                          fill={c % 2 === 0 ? input.roofColor : "transparent"}
                          fillOpacity={c % 2 === 0 ? 0.08 : 0}
                          stroke="#2563eb"
                          strokeOpacity={0.55}
                          strokeWidth={0.9}
                        />
                      </g>
                    );
                  })}
                  {Array.from({ length: rowCount }, (_, r) => {
                    if (r === 0) return null;
                    const yPx = item.oy - r * item.stepY * item.scale;
                    return (
                      <line
                        key={r}
                        x1={0}
                        y1={yPx}
                        x2={item.boxW}
                        y2={yPx}
                        stroke="#f59e0b"
                        strokeWidth={1.2}
                        strokeDasharray="3 3"
                      />
                    );
                  })}
                </g>

                <polygon points={item.polyPoints} fill="none" stroke="#1e293b" strokeWidth={1.3} />
              </svg>

              <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center font-mono">
                {fmt(item.maxW, 2, locale)} {unitM} × {fmt(item.maxH, 2, locale)} {unitM}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
