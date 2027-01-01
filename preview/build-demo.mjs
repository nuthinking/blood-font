// Writes preview/demo.html: one self-contained page (font and script inlined)
// that shows the four levels of blood-ink.js on live text.
import { readFileSync, writeFileSync } from 'node:fs'

const here = name => new URL(name, import.meta.url)
const font = readFileSync(here('../fonts/Blood.woff2')).toString('base64')
const script = readFileSync(here('../dist/blood-ink.js'), 'utf8').replaceAll('</script', '<\\/script')

const levels = [
  ['flat', 'Flat', 'The font alone. This is what shows with no script, and it is all a font file can hold.'],
  ['filter', 'SVG filter', 'A rounded surface, a reflection and a still stipple, from one SVG filter.'],
  ['flow', 'SVG filter, moving', 'The same filter with the stipple drifting slowly downwards.'],
  ['grains', 'WebGL grains', 'Every dot is a particle. Its size follows the light on it, and it circles slowly with its neighbours.'],
]
const sample = level => `<div class="sample"><p class="blood logo" data-blood-ink="${level}">•BLOOD</p><p class="blood line" data-blood-ink="${level}">A stupidly fast language<br>for building anything</p></div>`

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Blood: ink levels</title>
<meta name="claude:search" content="A type specimen for Blood, a heavy condensed display font. It shows the word BLOOD and a tagline at four levels of the same liquid effect: flat letters, an SVG lighting filter, the filter with a drifting stipple, and WebGL particles sized by the light, and the ink follows the text colour, on dark or pale pages. Red glossy letters on a near-black page, with the few lines of HTML needed to use it.">
<style>
  @font-face { font-family: "Blood"; src: url(data:font/woff2;base64,${font}) format("woff2"); font-display: block; }
  body { margin: 0; background: #0c0b0b; color: #b8b0ad; font: 15px/1.5 ui-monospace, Menlo, monospace; }
  main { max-width: 1180px; margin: 0 auto; padding: 24px 32px 80px; }
  section { padding: 34px 0 10px; border-top: 1px solid #2a2224; }
  section:first-of-type { border-top: 0; }
  h1, h2 { color: #fff; font-size: 16px; margin: 0 0 4px; }
  section.light { background: #fbf8f4; color: #6b5f5c; margin: 34px -32px 0; padding: 34px 32px 40px; border-radius: 12px; }
  .light h2 { color: #1a1213; }
  p { margin: 0; max-width: 72ch; }
  .used { color: #7d7472; }
  .sample { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 44px; margin-top: 18px; }
  .blood { font-family: "Blood", Impact, sans-serif; color: #e0162b; margin: 0; max-width: none; line-height: 1; }
  .logo { font-size: clamp(90px, 17vw, 210px); letter-spacing: 0.01em; }
  .line { font-size: clamp(30px, 5.4vw, 66px); line-height: 1.12; }
  pre { margin: 14px 0 0; padding: 16px 18px; background: #161213; border: 1px solid #2a2224; border-radius: 8px; color: #e8dfdc; overflow-x: auto; font: inherit; }
</style></head><body><main>
<section><h1>Blood, with whatever the browser can do</h1>
<p>Marked with <code>data-blood-ink</code> and nothing else, so the script picks the best level available. <span class="used" data-used="auto"></span></p>
<div class="sample"><p class="blood logo" data-blood-ink>•BLOOD</p><p class="blood line" data-blood-ink>A stupidly fast language<br>for building anything</p></div>
<pre>&lt;link rel="stylesheet" href="blood.css"&gt;
&lt;script type="module" src="blood-ink.js"&gt;&lt;/script&gt;

&lt;h1 style="font-family: Blood" data-blood-ink&gt;BLOOD&lt;/h1&gt;</pre></section>
${levels.map(([level, name, text], i) => `<section><h2>${i + 1}. ${name}</h2>
<p>${text} <code>data-blood-ink="${level}"</code> <span class="used" data-used="${level}"></span></p>
${sample(level)}</section>`).join('\n')}
<section class="light"><h2>5. Any colour, any page</h2>
<p>The ink takes the text's CSS <code>color</code>. Here it is on a pale page in three colours, as WebGL grains.</p>
<div class="sample"><p class="blood logo" data-blood-ink="grains" style="color:#e0162b">•BLOOD</p><p class="blood line" data-blood-ink="grains" style="color:#1f4fd8">A stupidly fast language</p><p class="blood line" data-blood-ink="grains" style="color:#1b1416">for building anything</p></div>
</section>
</main>
<script type="module">
${script}
// Say which level each sample really got, once the script has upgraded it.
setTimeout(() => document.querySelectorAll('[data-used]').forEach(note => {
  const got = note.closest('section').querySelector('[data-blood-ink]').dataset.bloodInkLevel
  const asked = note.dataset.used
  if (asked === 'auto') note.textContent = got ? 'This browser got: ' + got + '.' : ''
  else if (got && got !== asked) note.textContent = '(not available here, showing ' + got + ')'
}), 1500)
</script>
</body></html>`
writeFileSync(here('./demo.html'), html)
