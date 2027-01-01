// Blood: a heavy condensed display face with soft, ink-swollen edges.
// Run with Runery:  npx runery check blood.mjs   /   npx runery font blood.mjs --out fonts/Blood.woff2
// The capitals live in src/letters.mjs, every other glyph in src/glyphs.mjs, and the corner rounding in src/goo.mjs.
import { family, range, glyph, path } from 'runery-lang'
import { buildGlyph, charactersFor, defaults, glyphs } from './src/glyphs.mjs'

const font = family('Blood', {
  cap: defaults.cap,
  stem: range(150, 120, 175),
  bar: range(125, 100, 145),
  width: range(410, 380, 460),
  bowl: range(150, 110, 190),
  round: range(34, 10, 60),
  fillet: range(50, 20, 70),
  swell: range(7, 0, 13),
})

// A goo contour ({start, segs}) as a closed Runery shape.
function shape(contour) {
  let pen = path(contour.start[0], contour.start[1])
  for (const s of contour.segs) pen = s[0] === 'L' ? pen.line(s[1], s[2]) : pen.cubic(s[1], s[2], s[3], s[4], s[5], s[6])
  return pen.close()
}

// The ink of one glyph. Its separate parts and its counters make one shape; parts that overlap others are laid on top.
function ink(key, p) {
  const g = buildGlyph(key, { cap: p.cap, stem: p.stem, bar: p.bar, width: p.width, bowl: p.bowl, round: p.round, fillet: p.fillet, swell: p.swell })
  const [first, ...rest] = g.contours.map(shape)
  const holes = g.holes.map(h => shape(h).reverse())
  const body = rest.length || holes.length ? first.compound(...rest, ...holes) : first
  return [body, ...g.extra.map(shape)]
}

const BEARING = 22
const keys = Object.keys(glyphs)
for (const key of keys) font.letter(key, p => ink(key, p), key === 'drop' ? 40 : BEARING)
font.glyph(' ', p => glyph(p.width * 0.56))

const named = { ' ': 'space', drop: 'drop' }
export default {
  font,
  word: 'BLOOD',
  opentype: {
    glyphs: Object.fromEntries([...keys, ' '].map(key => [key, { ...(named[key] ? { name: named[key] } : {}), unicode: charactersFor(key) }])),
    metadata: { ascender: 940, descender: -220, lineGap: 0, capHeight: 700, xHeight: 700 },
  },
}
