// Records the pictures the promo film uses: each line of the film set in Blood, at each rendering level it is
// shown at, captured from a browser. Moving levels are captured frame by frame and encoded as short loops.
// Writes video/plates/* and the table of character positions in blood_font_promo.blood.
// Needs Google Chrome and ffmpeg. `node plates.mjs` makes everything; `node plates.mjs blood any_pink` only those.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildGlyph, glyphs } from '../src/glyphs.mjs'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const here = name => fileURLToPath(new URL(name, import.meta.url))
const font = readFileSync(here('../fonts/Blood.woff2')).toString('base64')
// SLACK is spare room either side of the text inside its box, so the last letter's edge is never clipped.
const FPS = 30, LOOP_S = 4, PAD = 24, SLACK = 10, NIGHT = '#0a0a0a', RED = '#e0162b'

// The grains circle once every 11 and 7 seconds on a web page. Here they circle once and twice
// in four seconds, so a four-second recording loops without a jump and the motion reads on film.
// A recording also exposes the draw function, so frames can be stepped one at a time.
function scriptFor(dpr) {
  let s = readFileSync(here('../dist/blood-ink.js'), 'utf8')
  const swap = (from, to) => { if (!s.includes(from)) throw new Error(`blood-ink.js no longer contains: ${from}`); s = s.replaceAll(from, to) }
  swap('time * .55', 'time * 1.5708')
  swap('-time * .9', '-time * 3.1416')
  swap('dpr = Math.min(devicePixelRatio || 1, 2)', `dpr = ${dpr}`)
  swap('const stop = whileVisible(el, draw)', 'window.__draw = draw; const stop = whileVisible(el, draw)')
  // At macro scale the blurs are far wider than the shader's tap count, so they sample every few pixels.
  swap('const blurred = sigma => {', 'const blurred = wide => { const spread = Math.max(1, Math.ceil(wide / 32)), sigma = wide / spread;')
  swap('1 / w, 0', 'spread / w, 0')
  swap('0, 1 / h', '0, spread / h')
  swap('Math.min(32, size * 0.009)', 'size * 0.009')
  swap('Math.min(32, size * 0.03)', 'size * 0.03')
  swap('Math.min(32, size * 0.055)', 'size * 0.055')
  return s.replaceAll('</script', '<\\/script')
}

function advance(text) {
  let units = 0
  for (const char of text.toUpperCase()) {
    if (char === ' ') units += 410 * 0.56
    else if (char === '•') units += buildGlyph('drop').w + 80
    else units += buildGlyph(char).w + 44
  }
  return units
}

// Every line is set at SIZE points and begins at the same place in its plate. Only the first and last line,
// BLOOD FONT, has the drop. Its plate has twice the pixels of the others, because the film opens on it enlarged.
const SIZE = 165
const grains = [
  { name: 'blood', text: '•BLOOD FONT', colour: RED, res: 4 },
  { name: 'fills', text: '4 FILLS', colour: RED },
  { name: 'any', text: 'ANY COLOUR', colour: RED },
  { name: 'any_pink', text: 'ANY COLOUR', colour: '#ff2d95' },
  { name: 'any_violet', text: 'ANY COLOUR', colour: '#8b5cf6' },
  { name: 'any_cyan', text: 'ANY COLOUR', colour: '#22d3ee' },
  { name: 'any_lime', text: 'ANY COLOUR', colour: '#c6f432' },
  { name: 'glyphs', text: '232 GLYPHS', colour: RED },
  { name: 'sample', text: 'ÅÉÑ ЖЮЯ ΣΩ', colour: RED },
  { name: 'install', text: 'EASY INSTALL', colour: RED },
  // A close-up inside the belly of the drop: a 16:9 piece of it filling a 1920 x 1080 frame. At 280 points the
  // piece was 112 x 63 points around (87, 197); it keeps that place in the drop at any size.
  { name: 'macro', text: '•', colour: RED, crop: { cx: SLACK + (77 * SIZE) / 280, cy: (197 * SIZE) / 280, w: (112 * SIZE) / 280, h: (63 * SIZE) / 280 } },
]
// The same line at the three levels that are not the grains: two stills and one recording.
const FILLS = '4 FILLS'

const only = process.argv.slice(2), wanted = name => !only.length || only.includes(name)
const even = n => n + (n % 2)
const box = text => ({ textW: Math.ceil((advance(text) * SIZE) / 1000) + 2 * SLACK, textH: Math.ceil(1.16 * SIZE) })
const style = (colour, textW, textH, left, top) => `
  @font-face { font-family: "Blood"; src: url(data:font/woff2;base64,${font}) format("woff2"); font-display: block; }
  html, body { margin: 0; background: ${NIGHT}; overflow: hidden; }
  p { position: absolute; left: ${left}px; top: ${top}px; margin: 0; width: ${textW}px; height: ${textH}px; font: ${SIZE}px/1.16 "Blood"; color: ${colour}; white-space: nowrap; text-indent: ${SLACK}px; }
  pre { display: none; }`
const chrome = args => execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', `--user-data-dir=${here('./plates/.chrome')}`, ...args], { maxBuffer: 2 ** 31 - 1, stdio: ['ignore', 'pipe', 'ignore'] })
const encode = (dir, ext, out) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}%04d.${ext}`, '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', '-pix_fmt', 'yuv420p', out])
mkdirSync(here('./plates/'), { recursive: true })

for (const plate of grains) {
  if (!wanted(plate.name)) continue
  const { textW, textH } = box(plate.text), frames = FPS * LOOP_S
  // A plate shows the whole text with a margin, at `res` pixels a point: 2 unless it says otherwise. The macro
  // shows its crop at 1920 x 1080.
  const res = plate.res ?? 2, dpr = plate.crop ? Math.round(1920 / plate.crop.w) : res
  const outW = plate.crop ? 1920 : even((textW + 2 * PAD) * res), outH = plate.crop ? 1080 : even((textH + 2 * PAD) * res)
  const source = plate.crop
    ? `(${plate.crop.cx - plate.crop.w / 2}) * ${dpr}, (${plate.crop.cy - plate.crop.h / 2}) * ${dpr}, ${plate.crop.w * dpr}, ${plate.crop.h * dpr}, 0, 0, ${outW}, ${outH}`
    : `0, 0, gl.width, gl.height, ${PAD * res}, ${PAD * res}, ${textW * res}, ${textH * res}`
  const page = here(`./plates/${plate.name}.html`), dir = here(`./plates/${plate.name}/`)
  writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8"><title>wait</title><style>${style(plate.colour, textW, textH, 0, 0)}
</style></head><body><p data-blood-ink="grains">${plate.text}</p><pre id="out"></pre>
<script type="module">
${scriptFor(dpr)}
await document.fonts.ready
await new Promise(done => setTimeout(done, 900))
const gl = document.querySelector('canvas'), out = document.createElement('canvas'), pen = out.getContext('2d'), shots = []
out.width = ${outW}; out.height = ${outH}
for (let frame = 0; frame < ${frames}; frame++) {
  window.__draw((frame * 1000) / ${FPS})
  pen.fillStyle = '${NIGHT}'; pen.fillRect(0, 0, out.width, out.height)
  pen.drawImage(gl, ${source})
  shots.push(out.toDataURL('image/jpeg', 0.94))
}
document.getElementById('out').textContent = shots.join('\\n')
document.title = 'done'
</script></body></html>`)
  const shots = chrome(['--enable-unsafe-swiftshader', '--virtual-time-budget=20000', '--dump-dom', `file://${page}`]).toString().match(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g) ?? []
  if (shots.length !== frames) throw new Error(`${plate.name}: expected ${frames} frames, got ${shots.length}`)
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir)
  shots.forEach((shot, i) => writeFileSync(`${dir}${String(i).padStart(4, '0')}.jpg`, Buffer.from(shot.split(',')[1], 'base64')))
  encode(dir, 'jpg', here(`./plates/${plate.name}.mp4`))
  console.log(plate.name, `${outW}x${outH}`, `${frames} frames`)
}

// The FILLS line as the font alone, with the SVG filter, and with the filter moving. They have the size and
// margins of the grains plate of the same line, so the film can cut from one to another without anything moving.
// In the recording the grain of the filter slides down at 9 pixels a second, as it does on a page: each frame is
// one screenshot with the grain moved to where it is at that moment.
{
  const { textW, textH } = box(FILLS), window = `--window-size=${textW + 2 * PAD},${textH + 2 * PAD}`
  const page = (level, extra) => `<!doctype html><html><head><meta charset="utf-8"><style>${style(RED, textW, textH, PAD, PAD)}
</style></head><body><p${level ? ` data-blood-ink="${level}"` : ''}>${FILLS}</p>
<script type="module">
${readFileSync(here('../dist/blood-ink.js'), 'utf8').replaceAll('</script', '<\\/script')}
${extra}
</script></body></html>`
  const shoot = (file, address) => chrome(['--force-device-scale-factor=2', window, '--virtual-time-budget=4000', `--screenshot=${file}`, address])
  if (wanted('fills_flat')) { writeFileSync(here('./plates/fills_flat.html'), page('', '')); shoot(here('./plates/fills_flat.png'), `file://${here('./plates/fills_flat.html')}`); console.log('fills_flat') }
  if (wanted('fills_filter')) { writeFileSync(here('./plates/fills_filter.html'), page('filter', '')); shoot(here('./plates/fills_filter.png'), `file://${here('./plates/fills_filter.html')}`); console.log('fills_filter') }
  if (wanted('fills_flow')) {
    const file = here('./plates/fills_flow.html'), dir = here('./plates/fills_flow/'), frames = Math.round(FPS * 1.2)
    // The same two lines the script runs on every frame at this level, for the moment given in the address.
    writeFileSync(file, page('filter', `await document.fonts.ready
const [a, b] = document.querySelectorAll('feOffset'), dy = ((Number(location.hash.slice(1)) / 1000) * 9) % 256
a.setAttribute('dy', dy.toFixed(2)); b.setAttribute('dy', (dy - 256).toFixed(2))`))
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir)
    for (let f = 0; f < frames; f++) shoot(`${dir}${String(f).padStart(4, '0')}.png`, `file://${file}#${Math.round((f * 1000) / FPS)}`)
    encode(dir, 'png', here('./plates/fills_flow.mp4'))
    console.log('fills_flow', `${frames} frames`)
  }
}

// Where every character of every line ends, for the film's caret: one list for all lines, each line starting at
// its own offset. Distances are in points from the left edge of the plate.
{
  const lines = grains.filter(g => !g.crop && !g.name.startsWith('any_'))
  const ends = [], consts = []
  for (const line of lines) {
    const { textW, textH } = box(line.text), NAME = line.name.toUpperCase()
    consts.push(`priv const AT_${NAME}: u64 = ${ends.length}u64`, `priv const N_${NAME}: u64 = ${[...line.text].length}u64`, `priv const W_${NAME}: f32 = ${textW + 2 * PAD}.0`)
    let units = 0
    ends.push(PAD + SLACK)
    for (const char of line.text) { units += advance(char); ends.push(PAD + SLACK + (units * SIZE) / 1000) }
    consts.push(`priv const H_LINE: f32 = ${textH + 2 * PAD}.0`)
  }
  const macro = grains.find(g => g.crop).crop
  const film = here('./blood_font_promo.blood'), src = readFileSync(film, 'utf8')
  const from = src.indexOf('// lines:begin'), to = src.indexOf('// lines:end')
  if (from < 0 || to < 0) throw new Error('blood_font_promo.blood has no lines markers')
  writeFileSync(film, src.slice(0, from) + `// lines:begin (written by plates.mjs)
priv const SIZE: f32 = ${SIZE}.0
${[...new Set(consts)].join('\n')}
priv const ENDS: [f32; ${ends.length}] = [${ends.map(n => n.toFixed(2)).join(', ')}]
// The middle of the macro plate's view inside a line plate, and its size, in points.
priv const MACRO_X: f32 = ${(PAD + macro.cx).toFixed(2)}
priv const MACRO_Y: f32 = ${(PAD + macro.cy).toFixed(2)}
priv const MACRO_W: f32 = ${macro.w.toFixed(3)}
` + src.slice(to))
  console.log('lines', lines.map(l => `${l.name} ${Math.round((advance(l.text) * SIZE) / 1000)}pt`).join(', '))
}
