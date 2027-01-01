// Writes preview/glyphs.html: every glyph of Blood, block by block, for review.
// The page is self-contained: the font is inlined.
import { readFileSync, writeFileSync } from 'node:fs'
import { glyphs } from '../src/glyphs.mjs'

const here = name => new URL(name, import.meta.url)
const font = readFileSync(here('../fonts/Blood.woff2')).toString('base64')
const keys = Object.keys(glyphs).filter(k => k !== 'drop')
const within = (lo, hi) => k => k.codePointAt(0) >= lo && k.codePointAt(0) <= hi
const blocks = [
  ['Capitals', keys.filter(k => /^[A-Z]$/.test(k)).concat('•')],
  ['Figures', keys.filter(k => /^[0-9]$/.test(k))],
  ['Punctuation and symbols', keys.filter(k => !/^[A-Z0-9]$/.test(k) && (k.codePointAt(0) < 0xc0 || within(0x2000, 0x20ff)(k)))],
  ['Accented and extra Latin', keys.filter(k => within(0xc0, 0x24f)(k) || k === 'ẞ')],
  ['Cyrillic', keys.filter(within(0x400, 0x4ff))],
  ['Greek', keys.filter(within(0x370, 0x3ff))],
]
const code = k => 'U+' + k.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const words = ['BLOOD TYPE 2027', 'QUICK WAX JAZZ, 100% FRESH!', 'ÉCOLE FRANÇAISE · SEÑOR MUÑOZ · GRÖSSE ÜBER', 'ŻÓŁĆ GĘŚLĄ JAŹŃ · PŘÍLIŠ ŽLUŤOUČKÝ KŮŇ', 'СЪЕШЬ ЕЩЁ ЭТИХ МЯГКИХ БУЛОК', 'ЇЖАК ҐАНОК ЄВРОПА · ЦЕ ЩЕ ЖИВЕ', 'ΑΙΜΑ · ΞΕΣΚΕΠΑΖΩ ΤΗΝ ΨΥΧΟΦΘΟΡΑ']

writeFileSync(here('./glyphs.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blood: glyph review</title>
<meta name="claude:search" content="A review sheet for the Blood display font. It shows every glyph large in a grid, grouped into capitals, figures, punctuation, accented Latin, Cyrillic and Greek, each with its character and Unicode number, followed by sample lines in several languages. White letters on a near-black page.">
<style>
  @font-face { font-family: "Blood"; src: url(data:font/woff2;base64,${font}) format("woff2"); }
  body { margin: 0; background: #0c0b0b; color: #a39a97; font: 14px/1.5 ui-monospace, Menlo, monospace; }
  main { max-width: 1280px; margin: 0 auto; padding: 32px 28px 80px; }
  h1 { color: #fff; font-size: 18px; margin: 0 0 6px; }
  h2 { color: #fff; font-size: 15px; margin: 44px 0 14px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px; }
  .cell { background: #161213; border: 1px solid #2a2224; border-radius: 8px; padding: 14px 6px 8px; text-align: center; overflow: hidden; }
  .cell b { display: block; font: 400 64px/1.45 "Blood", serif; color: #f4efec; white-space: nowrap; }
  .cell span { font-size: 11px; }
  .line { font: 400 clamp(30px, 5.2vw, 68px)/1.18 "Blood", serif; color: #f4efec; margin: 0 0 10px; overflow-wrap: anywhere; }
</style></head><body><main>
<h1>Blood: glyph review</h1>
<p>${keys.length + 1} glyphs. Under each is the character as a system font draws it, and its Unicode number.</p>
${blocks.map(([name, list]) => `<h2>${name} (${list.length})</h2>
<div class="grid">${list.map(k => `<div class="cell"><b>${escape(k)}</b><span>${escape(k)} ${code(k)}</span></div>`).join('')}</div>`).join('\n')}
<h2>In use</h2>
${words.map(w => `<p class="line">${escape(w)}</p>`).join('\n')}
</main></body></html>`)
console.log(blocks.map(([n, l]) => `${n}: ${l.length}`).join(', '))
