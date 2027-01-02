"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { clear, ink } from "@/lib/blood-ink";
import { INK, type Level } from "@/lib/site";

type Props = {
  text: string;
  level?: Level;
  /** Any CSS colour. The ink, its shadows and its stipple are all derived from it. */
  colour?: string;
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  style?: CSSProperties;
};

/** Text set in Blood with the ink effect on it. It stays real, selectable text. */
export function Ink({
  text,
  level = "auto",
  colour = INK,
  as: Tag = "span",
  className = "",
  style,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const size = style?.fontSize;

  // The effect is rebuilt when anything it was measured from changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: text, colour and size are read from the element by the script.
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    ink(element, level);
    return () => clear(element);
  }, [text, level, colour, size]);

  return (
    <Tag
      ref={ref as never}
      // Marks the text as waiting for its ink, so the stylesheet hides it until the effect is on.
      data-blood-ink={level}
      className={`font-blood inline-block leading-none ${className}`}
      style={{ ...style, color: colour }}
    >
      {text}
    </Tag>
  );
}
