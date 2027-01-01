import { GLYPH_LIST } from "@/lib/glyph-list";

const code = (glyph: string) =>
  `U+${(glyph.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;

/** Every glyph in bordered cells, four rows deep, scrolling sideways. */
export function GlyphGrid() {
  return (
    <section
      aria-label={`All ${GLYPH_LIST.length} glyphs`}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must take focus so the keyboard can scroll it.
      tabIndex={0}
      className="scroll-x overflow-x-scroll rounded-xl border border-seam outline-none focus-visible:border-blood"
    >
      <ul className="grid w-max grid-flow-col grid-rows-3 gap-px bg-seam sm:grid-rows-4">
        {GLYPH_LIST.map((glyph) => (
          <li
            key={glyph}
            title={`${glyph} ${code(glyph)}`}
            className="group flex h-28 w-24 flex-col items-center justify-center bg-night"
          >
            <span className="font-blood text-5xl text-bone leading-[1.3] transition-colors duration-150 group-hover:text-blood">
              {glyph}
            </span>
            <span className="font-mono text-[10px] text-ash/70">
              {code(glyph)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
