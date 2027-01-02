export const REPO = "https://github.com/nuthinking/blood-font";
export const LEVELS = [
  {
    id: "flat",
    name: "Flat",
    needs: "No script",
    line: "The font alone. This is what shows before the script runs, and it is all a font file can hold.",
  },
  {
    id: "filter",
    name: "Filter",
    needs: "SVG filter",
    line: "A rounded surface, a reflection and a still stipple.",
  },
  {
    id: "flow",
    name: "Flow",
    needs: "SVG filter, animated",
    line: "The same filter with the stipple drifting slowly downwards.",
  },
  {
    id: "grains",
    name: "Grains",
    needs: "WebGL2",
    line: "Every dot is a particle, sized by the light that falls on it.",
  },
] as const;
export type Level = (typeof LEVELS)[number]["id"] | "auto";
/** The default ink: a red vivid enough to read as wet. */
export const INK = "#e0162b";
export const COLOURS = [
  { id: "#e0162b", name: "Blood" },
  { id: "#7a0c1a", name: "Oxblood" },
  { id: "#1f4fd8", name: "Blue" },
  { id: "#2f9e44", name: "Green" },
  { id: "#e6a700", name: "Gold" },
  { id: "#1b1416", name: "Black" },
] as const;

const CDN = "https://cdn.jsdelivr.net/npm/blood-font";
export const SNIPPETS = {
  HTML: `<link rel="stylesheet" href="${CDN}/fonts/blood.css">
<script type="module" src="${CDN}/dist/blood-ink.min.js"></script>

<h1 style="font-family: Blood" data-blood-ink>BLOOD</h1>`,
  React: `// npm install blood-font
import "blood-font/blood.css";
import { clear, ink } from "blood-font";
import { useEffect, useRef } from "react";

export function Ink({ text, level = "auto" }) {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    ink(element, level);
    return () => clear(element);
  }, [text, level]);
  return <span ref={ref} data-blood-ink={level} style={{ fontFamily: "Blood" }}>{text}</span>;
}`,
  "Next.js": `// npm install blood-font

// app/layout.tsx
import "blood-font/blood.css";

// components/ink.tsx
"use client";
import { clear, ink } from "blood-font";
import { useEffect, useRef } from "react";

export function Ink({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    ink(element);
    return () => clear(element);
  }, [text]);
  return <span ref={ref} data-blood-ink style={{ fontFamily: "Blood" }}>{text}</span>;
}`,
} as const;
