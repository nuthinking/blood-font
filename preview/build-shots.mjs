// Writes the pages that the README images are photographed from, into preview/shots/.
// Each page is one fixed-size frame, self-contained, with the font and the ink script inlined.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { glyphs } from '../src/glyphs.mjs'

const here = name => new URL(name, import.meta.url)
const font = readFileSync(here('../fonts/Blood.woff2')).toString('base64')
const script = readFileSync(here('../dist/blood-ink.js'), 'utf8').replaceAll('</script', '<\\/script')
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Every glyph in reading order: capitals, the drop, figures, punctuation, then the other scripts.
const keys = Object.keys(glyphs).filter(k => k !== 'drop' && !'‘’“”'.includes(k))
const rank = k => {
  const c = k.codePointAt(0)
  return /^[A-Z]$/.test(k) ? 0 : /^[0-9]$/.test(k) ? 1 : c >= 0x400 && c <= 0x4ff ? 4 : c >= 0x370 && c <= 0x3ff ? 5 : (c >= 0xc0 && c <= 0x24f) || k === 'ẞ' ? 3 : 2
}
const ordered = [...keys.filter(k => rank(k) === 0), '•', ...[1, 2, 3, 4, 5].flatMap(r => keys.filter(k => rank(k) === r))]

// width and height are the size of the frame in CSS pixels.
export const shots = {
  banner: { width: 1280, height: 560, body: `
    <div class="centre">
      <p class="blood" data-blood-ink style="font-size: 300px">•BLOOD</p>
      <p class="note">a display font with a liquid ink effect</p>
    </div>` },
  levels: { width: 1280, height: 400, body: `
    <div class="row">${[['flat', 'flat', 'the font alone'], ['filter', 'filter', 'SVG filter'], ['flow', 'flow', 'SVG filter, moving'], ['grains', 'grains', 'WebGL particles']].map(([level, name, line]) => `
      <div class="cell"><p class="blood" data-blood-ink="${level}" style="font-size: 150px">INK</p><p class="note"><b>${name}</b>${line}</p></div>`).join('')}
    </div>` },
  specimen: { width: 1280, height: 1110, body: `
    <div class="stack">
      <p class="blood" data-blood-ink style="font-size: 214px; color: #e0162b">Stupidly fast</p>
      <p class="blood" data-blood-ink style="font-size: 163px; color: #e6a700">Żółć · Ærø · Größe</p>
      <p class="blood" data-blood-ink style="font-size: 173px; color: #1f4fd8">Кровь и чернила</p>
      <p class="blood" data-blood-ink style="font-size: 178px; color: #2f9e44">Αιμα και μελανι</p>
      <p class="blood" data-blood-ink style="font-size: 156px; color: #f4efec">0123456789 & 100%</p>
    </div>` },
  glyphs: { width: 1280, height: 640, body: `
    <p class="blood all">${ordered.map(escape).join('').replace('•', '<span>•</span>')}</p>` },
}

mkdirSync(here('./shots/'), { recursive: true })
for (const [name, shot] of Object.entries(shots)) {
  writeFileSync(here(`./shots/${name}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Blood: ${name}</title>
<style>
  @font-face { font-family: "Blood"; src: url(data:font/woff2;base64,${font}) format("woff2"); font-display: block; }
  html, body { margin: 0; width: ${shot.width}px; height: ${shot.height}px; overflow: hidden; }
  body { background: radial-gradient(120% 140% at 50% 0%, #1b0f11 0%, #0c0b0b 62%); color: #a39a97; font: 15px/1.4 ui-monospace, Menlo, monospace; display: grid; place-items: center; }
  p { margin: 0; }
  .blood { font-family: "Blood"; color: #e0162b; line-height: 1; white-space: nowrap; }
  .note { letter-spacing: 0.22em; text-transform: uppercase; font-size: 14px; }
  .note b { display: block; color: #f4efec; font-weight: 600; margin-bottom: 4px; }
  .centre { text-align: center; } .centre .note { margin-top: 34px; }
  .row { display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; } .cell { text-align: center; padding: 0 10px; } .cell .note { margin-top: 30px; }
  .cell + .cell { border-left: 1px solid #2a2224; }
  .stack { display: grid; gap: 26px; justify-items: start; width: 1150px; }
  .all { width: 1170px; white-space: normal; line-break: anywhere; word-break: break-all; font-size: 56px; line-height: 1.3; letter-spacing: 0.055em; color: #f4efec; }
  .all span { color: #e0162b; }
</style></head><body>${shot.body}
<script type="module">
${script}
</script></body></html>`)
}
console.log(Object.entries(shots).map(([n, s]) => `${n} ${s.width}x${s.height}`).join(', '))
