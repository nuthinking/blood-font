# Blood

A heavy, condensed display font with soft, ink-swollen edges, and a small script that turns text set in it into glossy, stippled liquid.

![The word BLOOD with a drop, as glossy, stippled red letters on a dark background](docs/banner.jpg)

Inspired by the [Blood programming language](https://blood-lang.org/). This is an independent project and is not affiliated with it.

## Use it

From a CDN, with nothing to install:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/blood-font/fonts/blood.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/blood-font/dist/blood-ink.min.js"></script>

<h1 style="font-family: Blood" data-blood-ink>BLOOD</h1>
```

Or as a package:

```sh
npm install blood-font
```

```js
import "blood-font/blood.css";
import { ink, clear } from "blood-font";

ink(document.querySelector("h1"));        // the best level the browser can do
ink(document.querySelector("h2"), "filter"); // or a level you choose
```

Importing the package also upgrades every element marked with `data-blood-ink`.

The text stays real text. The script picks the best level the browser can do:

| Level | Needs | What you get |
| --- | --- | --- |
| `flat` | nothing | The font alone |
| `filter` | SVG filters | A rounded surface, a reflection and a still stipple |
| `flow` | SVG filters | The same, with the stipple drifting |
| `grains` | WebGL2 | Every dot is a particle sized by the light on it |

![The word INK at the four levels: flat, filter, flow and grains](docs/levels.jpg)

Force a level with `data-blood-ink="filter"`. The ink takes the text's CSS `color`, so it works in any colour and on dark or pale pages. People who ask for reduced motion get still versions.

Marked text stays invisible until its ink is on, so it never shows flat first. That comes from a rule in `blood.css`. If the script has not run after two seconds, the text appears as the font alone. The rule looks for the `data-blood-ink` attribute, so if you call `ink()` yourself, put the attribute on the element too: `<h1 data-blood-ink>`.

## What is in the font

232 glyphs, all in one case: lowercase letters map to the capitals.

- Latin capitals A to Z, figures, and common punctuation and symbols.
- Accented Latin for most European languages.
- Cyrillic capitals for Russian, Ukrainian, Belarusian and Bulgarian.
- Greek capitals, without accents.
- A drop, typed as `•`.

![Every glyph in the font: capitals, figures, punctuation, accented Latin, Cyrillic and Greek](docs/glyphs.jpg)

![Sample lines in red, gold, blue, green and white: English, accented Latin, Russian, Greek and figures](docs/specimen.jpg)

`preview/glyphs.html` shows every glyph. Build it with `node preview/build-glyphs.mjs`.

## Layout

| Path | What it is |
| --- | --- |
| `blood.mjs` | The font program, for [Runery](https://runery-lang.github.io/) |
| `src/letters.mjs` | Each capital as a straight-sided polygon |
| `src/glyphs.mjs` | Every other glyph: figures, punctuation, accents, Cyrillic, Greek |
| `src/goo.mjs` | Rounds the corners and swells the edges |
| `fonts/` | The compiled font: OTF, WOFF2 and a stylesheet |
| `dist/blood-ink.js` | The ink effect, with its types and a minified copy |
| `docs/` | Images for this README, photographed from pages that `preview/build-shots.mjs` writes |
| `preview/` | Single-file pages: the four ink levels, and a sheet of every glyph |
| `site/` | The website (Next.js, TypeScript, Tailwind, bun) |

## Build the font

Needs Node 22 or later, and Python 3.12 for the compiler.

```sh
npm install
python3.12 -m venv .venv
.venv/bin/python -m pip install -r node_modules/runery-lang/requirements.txt
npx runery check blood.mjs
npm run build:font
```

The font compiles and verifies. Runery's check also reports curve-smoothness warnings, so it does not pass strict mode.

## Run the site

```sh
cd site
bun install
bun run sync   # copies the font and the script in from this folder
bun run dev
```

## Licence

The font is under the [SIL Open Font License 1.1](OFL.txt). The code is under the [MIT License](LICENSE).
