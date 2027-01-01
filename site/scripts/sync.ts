// Copies the font and the ink script from the font project into the site,
// and writes the outlines used by the "How it is made" diagrams.
// Run with: bun run sync
import { copyFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { glyphs } from "../../src/glyphs.mjs";
import { toSvg } from "../../src/goo.mjs";
import { build, defaults, letters } from "../../src/letters.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const font = join(root, "..");

copyFileSync(join(font, "dist/blood-ink.js"), join(root, "lib/blood-ink.js"));
copyFileSync(
  join(font, "dist/blood-ink.d.ts"),
  join(root, "lib/blood-ink.d.ts"),
);
copyFileSync(
  join(font, "fonts/Blood.woff2"),
  join(root, "app/fonts/Blood.woff2"),
);
for (const file of ["Blood.woff2", "Blood.otf", "blood.css"])
  copyFileSync(join(font, "fonts", file), join(root, "public/fonts", file));
copyFileSync(
  join(font, "dist/blood-ink.js"),
  join(root, "public/blood-ink.js"),
);

const TOP = 720;
const style = { ...defaults, swell: 7, round: 34, fillet: 50, gloss: 0 };
const raw = letters.B(style);
const corners = [...raw.outer, ...raw.holes].map((polygon: number[][]) =>
  polygon.map(([x, y]) => [Math.round(x), Math.round(TOP - y)]),
);
const skeleton = corners
  .map((polygon) => `M${polygon.map((point) => point.join(" ")).join("L")}Z`)
  .join("");
const soft = build("B", { ...style, swell: 0 });
const swollen = build("B", style);
const outline = (glyph: ReturnType<typeof build>) =>
  toSvg([...glyph.contours, ...glyph.holes], 0, TOP);

writeFileSync(
  join(root, "lib/diagram.ts"),
  `// Written by scripts/sync.ts. Do not edit by hand.
export const diagram = ${JSON.stringify({ width: Math.round(raw.w), height: 740, corners: corners.flat(), skeleton, soft: outline(soft), swollen: outline(swollen) }, null, 2)};
`,
);
// Every character the font can draw, in the order the site shows them.
const keys = Object.keys(glyphs).filter((key) => key !== "drop");
const rank = (key: string) => {
  const code = key.codePointAt(0) ?? 0;
  if (/^[A-Z]$/.test(key)) return 0;
  if (/^[0-9]$/.test(key)) return 1;
  if (code >= 0x400 && code <= 0x4ff) return 4;
  if (code >= 0x370 && code <= 0x3ff) return 5;
  if (code >= 0xc0 && code <= 0x24f) return 3;
  return key === "\u1e9e" ? 3 : 2;
};
const ordered = [
  ...keys.filter((key) => rank(key) === 0),
  "\u2022",
  ...[1, 2, 3, 4, 5].flatMap((group) =>
    keys.filter((key) => rank(key) === group),
  ),
];
writeFileSync(
  join(root, "lib/glyph-list.ts"),
  `// Written by scripts/sync.ts. Do not edit by hand.
export const GLYPH_LIST: string[] = ${JSON.stringify(ordered)};
`,
);

console.log("Synced the font, the ink script and the diagram outlines.");
