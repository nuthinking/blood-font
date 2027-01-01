import { CopyButton } from "@/components/copy-button";
import { Diagram } from "@/components/diagram";
import { GlyphGrid } from "@/components/glyph-grid";
import { Ink } from "@/components/ink";
import { Section } from "@/components/section";
import { Snippets } from "@/components/snippets";
import { Tester } from "@/components/tester";
import { LEVELS, REPO, SNIPPETS } from "@/lib/site";

const NAV = [
  ["Try it", "#try"],
  ["Ink levels", "#levels"],
  ["Use it", "#use"],
  ["Glyphs", "#glyphs"],
  ["How it is made", "#made"],
] as const;
const ATTRIBUTES = [
  [
    "data-blood-ink",
    "The best available: the WebGL grains where WebGL2 works, otherwise flow. With reduced motion, a still version.",
  ],
  ['data-blood-ink="flat"', "The font alone, with no effect."],
  ['data-blood-ink="filter"', "The SVG filter, with a still stipple."],
  ['data-blood-ink="flow"', "The SVG filter, with the stipple drifting."],
] as const;
const COLOUR_EXAMPLE = `<h1 style="font-family: Blood; color: #1f4fd8" data-blood-ink="filter">BLOOD</h1>`;
const SUPPORTED = [
  "The Latin capitals A to Z. Lowercase letters are drawn as capitals.",
  "Figures, 0 to 9.",
  "Common punctuation and symbols, including . , : ; ! ? - ( ) / & % # + = and the euro and dollar signs.",
  "Accented Latin for most European languages, such as É, Ñ, Ü, Ø, Ł, Ş and ẞ.",
  "Cyrillic capitals for Russian, Ukrainian, Belarusian and Bulgarian.",
  "Greek capitals, without accents.",
  "A drop, typed as a bullet (•).",
];
const UNSUPPORTED = [
  "True lowercase shapes. There is one case only.",
  "Some symbols, such as @ * ~ ^ { } and the copyright sign.",
  "Vietnamese, and the Maltese Ħ.",
  "The Serbian and Macedonian letters Љ, Њ, Ћ and Ђ.",
  "Greek with accents, such as Ά and Ώ.",
  "Every other script: Arabic, Hebrew, Chinese, Japanese, Korean and the rest.",
];
const STEPS = [
  {
    stage: "skeleton",
    name: "Skeleton",
    line: "Each letter starts as a polygon with straight sides. The B is 15 points.",
  },
  {
    stage: "soft",
    name: "Soft corners",
    line: "Outside corners get a small radius. Inside corners get a larger one, like liquid filling a join.",
  },
  {
    stage: "swollen",
    name: "Swell",
    line: "Every straight edge bows out by a few units, so strokes look like ink that has spread.",
  },
] as const;

export default function Home() {
  return (
    <main>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <a href="#top" className="font-blood text-2xl text-bone">
          •BLOOD
        </a>
        <nav
          aria-label="Sections"
          className="hidden gap-7 font-mono text-ash text-xs uppercase tracking-widest md:flex"
        >
          {NAV.map(([name, href]) => (
            <a key={href} href={href} className="hover:text-bone">
              {name}
            </a>
          ))}
          <a href={REPO} className="hover:text-bone">
            GitHub
          </a>
        </nav>
      </header>

      <section
        id="top"
        className="mx-auto max-w-6xl px-6 pt-10 pb-24 sm:px-10 sm:pt-16 sm:pb-32"
      >
        <Ink
          as="h1"
          text="•BLOOD"
          style={{ fontSize: "clamp(88px, 21vw, 300px)" }}
        />
        <p className="mt-10 max-w-3xl font-semibold text-3xl text-bone leading-tight sm:text-5xl">
          A heavy display font with a liquid ink effect.
        </p>
        <p className="mt-5 max-w-2xl text-ash text-lg leading-relaxed">
          Condensed capitals with soft corners. It works as a plain font, and
          one script adds the gloss and the stipple.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a
            href="/fonts/Blood.otf"
            download
            className="rounded-full bg-bone px-6 py-3 font-semibold text-night text-sm hover:bg-white"
          >
            Download the font
          </a>
          <CopyButton
            text={SNIPPETS.HTML}
            label="Copy the snippet"
            className="rounded-full border border-seam px-6 py-3 font-semibold text-bone text-sm hover:border-blood"
          />
        </div>
        <p className="mt-6 font-mono text-ash text-xs">
          Open source. Font under the SIL Open Font License, code under MIT.
        </p>
      </section>

      <Section id="try" title="Try it">
        <Tester />
      </Section>

      <Section id="levels" title="Ink levels">
        <p className="max-w-2xl text-ash text-lg leading-relaxed">
          The script picks the best level the browser can do. People who ask for
          reduced motion get still versions.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((level) => (
            <li
              key={level.id}
              className="rounded-xl border border-seam bg-soot p-5"
            >
              <div className="flex h-32 items-center justify-center overflow-hidden">
                <Ink
                  text="BLOOD"
                  level={level.id}
                  style={{ fontSize: "76px" }}
                />
              </div>
              <h3 className="mt-4 font-semibold text-bone text-xl">
                {level.name}
              </h3>
              <p className="mt-1 font-mono text-blood text-xs uppercase tracking-widest">
                {level.needs}
              </p>
              <p className="mt-3 text-ash text-sm leading-relaxed">
                {level.line}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="use" title="How to use it">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <ol className="space-y-5 text-bone text-lg">
              {[
                "Add the font stylesheet.",
                "Add the script.",
                "Mark a heading with data-blood-ink.",
              ].map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="font-blood text-3xl text-blood leading-none">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-ash leading-relaxed">
              The snippet loads both files from a CDN. To host them yourself,
              install the{" "}
              <code className="font-mono text-bone text-sm">blood-font</code>{" "}
              package or download them here:
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
              <a
                href="/blood-ink.js"
                download
                className="text-bone underline decoration-blood underline-offset-4"
              >
                blood-ink.js
              </a>
              <a
                href="/fonts/Blood.woff2"
                download
                className="text-bone underline decoration-blood underline-offset-4"
              >
                Blood.woff2
              </a>
              <a
                href="/fonts/Blood.otf"
                download
                className="text-bone underline decoration-blood underline-offset-4"
              >
                Blood.otf
              </a>
            </div>
          </div>
          <Snippets />
        </div>

        <h3 className="mt-16 font-semibold text-2xl text-bone">
          Set the ink level
        </h3>
        <p className="mt-3 max-w-2xl text-ash leading-relaxed">
          The value of the attribute sets the level. Leave it empty and the
          script chooses.
        </p>
        <dl className="mt-6 overflow-hidden rounded-xl border border-seam">
          {ATTRIBUTES.map(([attribute, result]) => (
            <div
              key={attribute}
              className="border-seam border-t px-5 py-4 first:border-t-0 sm:grid sm:grid-cols-[17rem_1fr] sm:gap-6"
            >
              <dt className="break-words font-mono text-bone text-sm">
                {attribute}
              </dt>
              <dd className="mt-1.5 text-ash text-sm leading-relaxed sm:mt-0">
                {result}
              </dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-14 font-semibold text-2xl text-bone">
          Set the colour
        </h3>
        <p className="mt-3 max-w-2xl text-ash leading-relaxed">
          Use CSS <code className="font-mono text-bone text-sm">color</code>, as
          for any text. The ink, its shadows and its stipple all follow it.
        </p>
        <pre className="mt-5 overflow-x-auto rounded-xl border border-seam bg-soot p-5 font-mono text-[13px] text-bone leading-relaxed">
          <code>{COLOUR_EXAMPLE}</code>
        </pre>
      </Section>

      <Section id="glyphs" title="Glyphs">
        <GlyphGrid />
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="font-semibold text-2xl text-bone">Supported</h3>
            <ul className="mt-4 space-y-2 text-ash leading-relaxed">
              {SUPPORTED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-2xl text-bone">Not supported</h3>
            <ul className="mt-4 space-y-2 text-ash leading-relaxed">
              {UNSUPPORTED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-8 max-w-2xl text-ash leading-relaxed">
          A character the font does not have is drawn in the next font of your
          CSS font stack, so check your text before you use it.
        </p>
      </Section>

      <Section id="made" title="How it is made">
        <p className="max-w-2xl text-ash text-lg leading-relaxed">
          Each letter is a short list of points. A small geometry script rounds
          and swells them, and the result is compiled with{" "}
          <a
            href="https://runery-lang.github.io/"
            className="text-bone underline decoration-blood underline-offset-4"
          >
            Runery
          </a>
          , a programming language for type design.
        </p>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.stage}
              className="rounded-xl border border-seam bg-soot p-5"
            >
              <Diagram stage={step.stage} />
              <h3 className="mt-4 font-semibold text-bone text-xl">
                <span className="mr-2 font-mono text-blood text-sm">
                  {index + 1}
                </span>
                {step.name}
              </h3>
              <p className="mt-2 text-ash text-sm leading-relaxed">
                {step.line}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <footer className="border-seam border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14 sm:px-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <p className="font-blood text-3xl text-bone">•BLOOD</p>
            <p className="mt-3 text-ash text-sm leading-relaxed">
              Inspired by the{" "}
              <a
                href="https://blood-lang.org/"
                className="text-bone underline decoration-blood underline-offset-4"
              >
                Blood programming language
              </a>
              . This font is an independent project and is not affiliated with
              it.
            </p>
            <p className="mt-3 text-ash text-sm">
              Font: SIL Open Font License 1.1. Code: MIT.
            </p>
          </div>
          <nav
            aria-label="Links"
            className="flex flex-wrap gap-x-7 gap-y-3 font-mono text-ash text-xs uppercase tracking-widest"
          >
            <a href="/fonts/Blood.otf" download className="hover:text-bone">
              Download
            </a>
            <a href={REPO} className="hover:text-bone">
              GitHub
            </a>
            <a
              href="https://runery-lang.github.io/"
              className="hover:text-bone"
            >
              Made with Runery
            </a>
          </nav>
        </div>
      </footer>
    </main>
  );
}
