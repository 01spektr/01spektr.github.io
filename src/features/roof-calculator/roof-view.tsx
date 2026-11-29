import { useId } from "react";
import { fmt, type Geometry, type Point, type RoofInput } from "./model";

export function RoofView({
  input: i,
  geometry: g,
  locale,
  flat = false,
  rotate = false,
}: {
  input: RoofInput;
  geometry: Geometry;
  locale: "ru" | "en" | "uz";
  flat?: boolean;
  rotate?: boolean;
}) {
  const unitM = locale === "ru" ? "м" : "m";
  const unitM2 = locale === "ru" ? "м²" : "m²";
  const copy = {
    ru: {
      section: "Поперечный разрез",
      topPlan: "План крыши сверху",
      drawing: "Аксонометрическая схема",
      roof: "крыши",
      area: "площадь",
      height: "высота",
      angle: "Угол",
      slope: "Скат",
      ridge: "Конёк",
      eaves: "Свес",
      sectionCaption: "Разрез и план сверху в масштабе · H от верха стен",
      drawingCaption: "Схема в масштабе · условная высота стен 2,6 м",
    },
    en: {
      section: "Cross-Section",
      topPlan: "Roof Top Plan",
      drawing: "Axonometric drawing",
      roof: "of the roof",
      area: "area",
      height: "height",
      angle: "Pitch",
      slope: "Slope",
      ridge: "Ridge",
      eaves: "Overhang",
      sectionCaption: "Scaled cross-section & roof top plan · H above wall top",
      drawingCaption: "Scale drawing · indicative wall height 2.6 m",
    },
    uz: {
      section: "Ko‘ndalang kesim",
      topPlan: "Tomning ustki rejasi",
      drawing: "Aksonometrik chizma",
      roof: "tom",
      area: "maydon",
      height: "balandlik",
      angle: "Burchak",
      slope: "Nishab",
      ridge: "Qirra",
      eaves: "Chiqindi",
      sectionCaption: "Masshtabli kesim va ustki reja · H devor tepasidan",
      drawingCaption: "Masshtabli chizma · devorning shartli balandligi 2,6 m",
    },
  }[locale];

  const uid = useId().replace(/:/g, "");

  // Architectural 2D Blueprint Mode (Cross-Section + Top Plan side-by-side)
  if (flat) {
    const wall = 2.4;
    // Left half: Cross-section (x: 20..265, y: 38..315)
    const secXs = g.profile.map((p) => p[0]);
    const secZs = [...g.profile.map((p) => p[1]), -wall];
    const minSX = Math.min(...secXs);
    const maxSX = Math.max(...secXs);
    const minSZ = Math.min(...secZs);
    const maxSZ = Math.max(...secZs);
    const secSpanX = Math.max(1, maxSX - minSX);
    const secSpanZ = Math.max(1, maxSZ - minSZ);
    const secScale = Math.min(185 / secSpanX, 175 / secSpanZ);
    const secCx = 148;
    const secCy = 188;
    const secMidX = (minSX + maxSX) / 2;
    const secMidZ = (minSZ + maxSZ) / 2;

    const sp = (x: number, z: number): [number, number] => [
      secCx + (x - secMidX) * secScale,
      secCy - (z - secMidZ) * secScale,
    ];

    const profPts = g.profile.map(([x, z]) => sp(x, z));
    const wallBL = sp(-i.width / 2, -wall);
    const wallBR = sp(i.width / 2, -wall);
    const wallTL = sp(-i.width / 2, 0);
    const wallTR = sp(i.width / 2, 0);
    const ridgePt = sp(i.type === "shed" ? i.width / 2 : 0, g.height);
    const baseMidPt = sp(i.type === "shed" ? i.width / 2 : 0, 0);
    const leftEavePt = profPts[0];
    const rightEavePt = profPts[profPts.length - 1];

    // Right half: Roof Top Plan (x: 295..540, y: 50..315)
    const totalW = i.width + 2 * i.eaves;
    const totalL = i.length + 2 * (i.type === "hip" ? i.eaves : i.gable);
    const planScale = Math.min(180 / Math.max(1, totalW), 185 / Math.max(1, totalL));
    const planCx = 425;
    const planCy = 185;
    const pp = (x: number, y: number): [number, number] => [
      planCx + x * planScale,
      planCy - y * planScale,
    ];

    const outerTL = pp(-totalW / 2, totalL / 2);
    const outerTR = pp(totalW / 2, totalL / 2);
    const outerBR = pp(totalW / 2, -totalL / 2);
    const outerBL = pp(-totalW / 2, -totalL / 2);

    const wallPlanTL = pp(-i.width / 2, i.length / 2);
    const wallPlanTR = pp(i.width / 2, i.length / 2);
    const wallPlanBR = pp(i.width / 2, -i.length / 2);
    const wallPlanBL = pp(-i.width / 2, -i.length / 2);

    // Ridge / hip lines in top plan
    const hipR = Math.max(0, (i.length - i.width) / 2);
    const ridgeTopPt = pp(0, i.type === "hip" ? hipR : totalL / 2);
    const ridgeBotPt = pp(0, i.type === "hip" ? -hipR : -totalL / 2);

    return (
      <svg
        className="rv-svg"
        viewBox="0 0 560 365"
        role="img"
        aria-label={`${copy.section} & ${copy.topPlan}: ${copy.area} ${fmt(g.area, 2, locale)} ${unitM2}`}
      >
        <defs>
          <pattern id={`${uid}-bp`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 H 0 V 20" fill="none" stroke="currentColor" strokeWidth=".5" />
          </pattern>
        </defs>
        <rect width="560" height="365" fill={`url(#${uid}-bp)`} className="rv-grid" />

        {/* Divider between Cross-Section and Top Plan */}
        <line x1="285" y1="24" x2="285" y2="332" stroke="#cbd5e1" strokeDasharray="4 4" strokeWidth="1" />

        {/* Titles */}
        <text x="148" y="28" textAnchor="middle" className="rv-label" style={{ fontWeight: 700, fontSize: 12 }}>
          {copy.section}
        </text>
        <text x="425" y="28" textAnchor="middle" className="rv-label" style={{ fontWeight: 700, fontSize: 12 }}>
          {copy.topPlan}
        </text>

        {/* --- LEFT: CROSS SECTION --- */}
        <polygon
          points={[...profPts, wallTR, wallBR, wallBL, wallTL].map((pt) => pt.join(",")).join(" ")}
          fill="#e2e8f0"
          fillOpacity="0.45"
          stroke="#64748b"
          strokeWidth="1.2"
        />
        {/* Ground baseline */}
        <line
          x1={leftEavePt[0] - 12}
          y1={wallBL[1]}
          x2={rightEavePt[0] + 12}
          y2={wallBR[1]}
          stroke="#475569"
          strokeWidth="1.4"
        />
        {/* Ceiling / Attic floor line (top of walls) */}
        <line
          x1={wallTL[0]}
          y1={wallTL[1]}
          x2={wallTR[0]}
          y2={wallTR[1]}
          stroke="#64748b"
          strokeDasharray="3 3"
          strokeWidth="1.1"
        />
        {/* Roof thickness contour */}
        <polyline
          points={profPts.map((pt) => pt.join(",")).join(" ")}
          fill="none"
          stroke={i.roofColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Height H dashed line */}
        <line
          x1={baseMidPt[0]}
          y1={baseMidPt[1]}
          x2={ridgePt[0]}
          y2={ridgePt[1]}
          stroke="#2563eb"
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
        <text
          x={i.type === "shed" ? ridgePt[0] - 8 : baseMidPt[0]}
          y={i.type === "shed" ? (baseMidPt[1] + ridgePt[1]) / 2 + 4 : baseMidPt[1] - 7}
          textAnchor={i.type === "shed" ? "end" : "middle"}
          fill="#1d4ed8"
          fontSize="11"
          fontWeight="700"
        >
          H = {fmt(g.height, 2, locale)} {unitM}
        </text>

        {/* Slope length & angle callouts */}
        <text
          x={(leftEavePt[0] + ridgePt[0]) / 2 - 14}
          y={(leftEavePt[1] + ridgePt[1]) / 2 - 11}
          textAnchor="middle"
          fill="#0f172a"
          fontSize="11"
          fontWeight="600"
        >
          {copy.slope} {fmt(g.slope, 2, locale)} {unitM}
        </text>
        <text x="26" y="54" fill="#2563eb" fontSize="11" fontWeight="700">
          α = {fmt(g.angle, 1, locale)}°{i.type === "mansard" ? ` / ${i.lowerAngle}°` : ""}
        </text>

        {/* Width B dimension below ground */}
        <g className="rv-dimension">
          <path
            d={`M ${wallBL[0]} ${wallBL[1] + 5} V ${wallBL[1] + 22} M ${wallBR[0]} ${wallBR[1] + 5} V ${wallBR[1] + 22} M ${wallBL[0]} ${wallBL[1] + 15} H ${wallBR[0]}`}
          />
          <text x={(wallBL[0] + wallBR[0]) / 2} y={wallBL[1] + 31} textAnchor="middle">
            B = {fmt(i.width, 2, locale)} {unitM}
          </text>
        </g>

        {/* --- RIGHT: TOP PLAN --- */}
        {/* Roof projection with eaves */}
        <polygon
          points={[outerTL, outerTR, outerBR, outerBL].map((pt) => pt.join(",")).join(" ")}
          fill={i.roofColor}
          fillOpacity="0.16"
          stroke={i.roofColor}
          strokeWidth="2"
        />
        {/* Inner building wall contour (dashed) */}
        <polygon
          points={[wallPlanTL, wallPlanTR, wallPlanBR, wallPlanBL].map((pt) => pt.join(",")).join(" ")}
          fill="none"
          stroke="#475569"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        {/* Ridge / Hip Lines */}
        {i.type === "hip" ? (
          <>
            <line x1={outerTL[0]} y1={outerTL[1]} x2={ridgeTopPt[0]} y2={ridgeTopPt[1]} stroke={i.roofColor} strokeWidth="2" />
            <line x1={outerTR[0]} y1={outerTR[1]} x2={ridgeTopPt[0]} y2={ridgeTopPt[1]} stroke={i.roofColor} strokeWidth="2" />
            <line x1={outerBL[0]} y1={outerBL[1]} x2={ridgeBotPt[0]} y2={ridgeBotPt[1]} stroke={i.roofColor} strokeWidth="2" />
            <line x1={outerBR[0]} y1={outerBR[1]} x2={ridgeBotPt[0]} y2={ridgeBotPt[1]} stroke={i.roofColor} strokeWidth="2" />
            {hipR > 0.01 && (
              <line x1={ridgeBotPt[0]} y1={ridgeBotPt[1]} x2={ridgeTopPt[0]} y2={ridgeTopPt[1]} stroke="#0f172a" strokeWidth="2.4" />
            )}
          </>
        ) : i.type !== "shed" ? (
          <line x1={ridgeBotPt[0]} y1={ridgeBotPt[1]} x2={ridgeTopPt[0]} y2={ridgeTopPt[1]} stroke="#0f172a" strokeWidth="2.4" />
        ) : null}

        {/* Outer roof dimensions */}
        <g className="rv-dimension">
          <path
            d={`M ${outerBL[0]} ${outerBL[1] + 5} V ${outerBL[1] + 22} M ${outerBR[0]} ${outerBR[1] + 5} V ${outerBR[1] + 22} M ${outerBL[0]} ${outerBL[1] + 15} H ${outerBR[0]}`}
          />
          <text x={(outerBL[0] + outerBR[0]) / 2} y={outerBL[1] + 31} textAnchor="middle">
            {fmt(totalW, 2, locale)} {unitM}
          </text>
          <path
            d={`M ${outerTR[0] + 5} ${outerTR[1]} H ${outerTR[0] + 20} M ${outerBR[0] + 5} ${outerBR[1]} H ${outerBR[0] + 20} M ${outerTR[0] + 13} ${outerTR[1]} V ${outerBR[1]}`}
          />
          <text
            x={outerTR[0] + 24}
            y={(outerTR[1] + outerBR[1]) / 2 + 4}
            textAnchor="start"
          >
            {fmt(totalL, 2, locale)} {unitM}
          </text>
        </g>

        <text x="280" y="355" textAnchor="middle" className="rv-caption">
          {copy.sectionCaption}
        </text>
      </svg>
    );
  }

  // Fallback Axonometric 2D SVG (used when user switches to 2D on Result tab or WebGL unavailable)
  const wall = 2.6;
  const project = (p: Point): [number, number] => {
    const x = rotate ? -p[0] : p[0],
      y = rotate ? -p[1] : p[1];
    return [x * 0.83 + y * 0.55, x * 0.28 - y * 0.42 - p[2] * 0.95];
  };
  const ground: Point[] = [
    [-i.width / 2, -i.length / 2, -wall],
    [i.width / 2, -i.length / 2, -wall],
    [i.width / 2, i.length / 2, -wall],
    [-i.width / 2, i.length / 2, -wall],
  ];
  const all = [...g.faces.flat(), ...ground].map(project);
  const xs = all.map((p) => p[0]),
    ys = all.map((p) => p[1]);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const scale = Math.min(370 / (maxX - minX), 215 / (maxY - minY));
  const p = (point: Point): [number, number] => {
    const q = project(point);
    return [260 + (q[0] - (minX + maxX) / 2) * scale, 165 + (q[1] - (minY + maxY) / 2) * scale];
  };
  const points = (face: Point[]) => face.map((v) => p(v).join(",")).join(" ");
  const dim = (a: Point, b: Point, label: string, dy = 20) => {
    const u = p(a),
      v = p(b);
    return (
      <g className="rv-dimension">
        <path
          d={`M ${u[0]} ${u[1] + 6} V ${u[1] + dy + 7} M ${v[0]} ${v[1] + 6} V ${v[1] + dy + 7} M ${u[0]} ${u[1] + dy} L ${v[0]} ${v[1] + dy}`}
        />
        <text x={(u[0] + v[0]) / 2} y={(u[1] + v[1]) / 2 + dy + 18} textAnchor="middle">
          {label}
        </text>
      </g>
    );
  };
  const walls: Point[][] = ground.map((a, k) => {
    const b = ground[(k + 1) % 4];
    return [a, b, [b[0], b[1], 0], [a[0], a[1], 0]];
  });
  const heightAt = (x: number) => {
    for (let k = 0; k < g.profile.length - 1; k++) {
      const a = g.profile[k],
        b = g.profile[k + 1];
      if (x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
    return 0;
  };
  const wallProfile: [number, number][] = [
    [-i.width / 2, heightAt(-i.width / 2)],
    ...g.profile.filter((v) => v[0] > -i.width / 2 && v[0] < i.width / 2),
    [i.width / 2, heightAt(i.width / 2)],
  ];
  const ends: Point[][] =
    i.type === "hip"
      ? []
      : [-i.length / 2, i.length / 2].map((y) => [
          [-i.width / 2, y, 0] as Point,
          ...wallProfile.map(([x, z]) => [x, y, z] as Point),
          [i.width / 2, y, 0] as Point,
        ]);
  const depth = (f: Point[]) =>
    f.reduce((s, v) => s + (rotate ? -1 : 1) * (v[0] - v[1]), 0) / f.length;
  const facades = [...walls, ...ends].sort((a, b) => depth(a) - depth(b));
  const sorted = g.faces
    .map((f, k) => ({ f, k }))
    .sort((a, b) => {
      const avg = (f: Point[]) =>
        f.reduce((s, v) => s + (rotate ? -1 : 1) * (v[0] - v[1]), 0) / f.length;
      return avg(a.f) - avg(b.f);
    });

  return (
    <svg
      className="rv-svg"
      viewBox="0 0 520 370"
      role="img"
      aria-label={`${copy.drawing} ${copy.roof}: ${copy.area} ${fmt(g.area, 2, locale)} ${unitM2}, ${copy.height} ${fmt(g.height, 2, locale)} ${unitM}`}
    >
      <defs>
        <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 H 0 V 24" fill="none" stroke="currentColor" strokeWidth=".5" />
        </pattern>
      </defs>
      <rect width="520" height="370" fill={`url(#${uid}-grid)`} className="rv-grid" />
      <polygon points={points(ground)} className="rv-ground" />
      {facades.map((f, k) => (
        <polygon key={k} points={points(f)} className={`rv-wall wall-${k % 2}`} />
      ))}
      {sorted.map(({ f, k }) => (
        <g key={k}>
          <clipPath id={`${uid}-${k}`}>
            <polygon points={points(f)} />
          </clipPath>
          <polygon
            points={points(f)}
            className={`rv-roof roof-face-${k % 4}`}
            style={{ fill: i.roofColor, fillOpacity: k % 2 === 0 ? 0.92 : 0.78 }}
          />
          <g clipPath={`url(#${uid}-${k})`} className="rv-seams">
            {Array.from({ length: 26 }, (_, n) => (
              <path key={n} d={`M ${n * 23 - 140} 0 l 240 370`} />
            ))}
          </g>
        </g>
      ))}
      {dim(ground[0], ground[1], `B · ${fmt(i.width, 2, locale)} ${unitM}`)}
      {dim(ground[1], ground[2], `A · ${fmt(i.length, 2, locale)} ${unitM}`, 27)}
      <g className="rv-height-note">
        <text x="28" y="34">
          H · {fmt(g.height, 2, locale)} {unitM}
        </text>
        <text x="28" y="54">
          {copy.angle} · {fmt(g.angle, 1, locale)}°
        </text>
      </g>
      <text x="260" y="359" textAnchor="middle" className="rv-caption">
        {copy.drawingCaption}
      </text>
    </svg>
  );
}
