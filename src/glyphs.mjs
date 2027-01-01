// Every glyph of Blood beyond the 26 capitals: figures, punctuation, accented
// Latin, Cyrillic and Greek. Like the capitals, each is a straight-sided polygon
// that `goo` rounds. Many are built from the capitals by mirroring, flipping or
// adding a mark.
import { goo, drop } from './goo.mjs'
import { letters, defaults } from './letters.mjs'

export { defaults }

// ---------------------------------------------------------------- helpers

const dims = p => {
  const { cap: H, stem: S, bar: T, width: W, bowl: K } = p
  return { H, S, T, W, K, m: H / 2, hr: K - S + 44, tm: T * 0.88, ks: K * 0.75, tight: 16, inner: 14 }
}
const area = poly => poly.reduce((a, q, i) => { const r = poly[(i + 1) % poly.length]; return a + q[0] * r[1] - r[0] * q[1] }, 0)
const each = (g, f) => ({ ...g, outer: g.outer.map(f), holes: g.holes.map(f), extra: (g.extra ?? []).map(f), shine: [] })
const mirror = g => each(g, poly => poly.map(([x, y, r]) => [g.w - x, y, r]))
const flip = (g, H) => each(g, poly => poly.map(([x, y, r]) => [x, H - y, r]))
const shift = (g, dx, dy = 0) => each(g, poly => poly.map(([x, y, r]) => [x + dx, y + dy, r]))
const rect = (x0, y0, x1, y1, r) => [[x0, y0, r], [x1, y0, r], [x1, y1, r], [x0, y1, r]]
const blob = (x, y, size) => rect(x, y, x + size, y + size, size * 0.42)
const glyph = (w, outer, holes = [], extra = []) => ({ w, outer, holes, extra })
const latin = (key, p) => ({ extra: [], ...letters[key](p) })
// Two or more glyphs side by side or on top of each other. Parts that overlap must go in `extra`.
const join = (w, ...parts) => glyph(w, parts.flatMap(g => g.outer), parts.flatMap(g => g.holes), parts.flatMap(g => g.extra ?? []))

export const glyphs = {}
for (const key of Object.keys(letters)) glyphs[key] = p => latin(key, p)

// ---------------------------------------------------------------- figures

Object.assign(glyphs, {
  0(p) {
    const { H, S, T, K, hr } = dims(p), W = p.width * 0.96
    return glyph(W, [[[0, 0, K], [W, 0, K], [W, H, K], [0, H, K]]], [[[S, T, hr], [W - S, T, hr], [W - S, H - T, hr], [S, H - T, hr]]])
  },
  1(p) {
    const { H, S, tight } = dims(p), x = 120
    return glyph(x + S, [[[x, 0], [x + S, 0], [x + S, H], [x + 20, H], [0, H - 140], [0, H - 275], [x, H - 200, tight]]])
  },
  2(p) {
    const { H, S, T, W, K, m, hr, tm, ks } = dims(p), a = 215
    return glyph(W, [[[0, 0], [W, 0], [W, T], [S, T, hr], [S, m - tm / 2, hr], [W, m - tm / 2, ks], [W, H, K], [0, H, K], [0, H - a], [S, H - a], [S, H - T, hr], [W - S, H - T, hr], [W - S, m + tm / 2, hr], [0, m + tm / 2, ks]]])
  },
  3(p) {
    const { H, S, T, W, K, m, hr, tm } = dims(p), a = 215, n = 16
    return glyph(W, [[[0, 0, K], [W, 0, K], [W, m - 92, 130], [W - 34, m + 4, 70], [W - n, m + 92, 130], [W - n, H, K * 0.85], [0, H, K * 0.85], [0, H - a], [S, H - a], [S, H - T, hr], [W - S - n, H - T, hr], [W - S - n, m + tm / 2, hr], [S + 50, m + tm / 2], [S + 50, m - tm / 2], [W - S, m - tm / 2, hr], [W - S, T, hr], [S, T, hr], [S, a], [0, a]]])
  },
  4(p) {
    const { H, S, T, W, hr } = dims(p), y = 190
    return glyph(W, [[[W - S, 0], [W, 0], [W, H], [W - S, H], [W - S, y + T, hr], [S, y + T, hr], [S, H], [0, H], [0, y, 70], [W - S, y]]])
  },
  5(p) {
    const { H, S, T, W, K, m, hr, tm, ks } = dims(p), a = 215, top = m + tm / 2 + 25
    return glyph(W, [[[0, 0, K], [W, 0, K], [W, top, ks], [S, top, 30], [S, H - T, 30], [W - 20, H - T], [W - 20, H], [0, H], [0, top - tm], [W - S, top - tm, hr], [W - S, T, hr], [S, T, hr], [S, a], [0, a]]])
  },
  6(p) {
    const { H, S, T, W, K, m, hr, tm, ks } = dims(p), a = 215, top = m + tm / 2 + 25
    return glyph(W, [[[0, 0, K], [W, 0, K], [W, top, ks], [S, top, 30], [S, H - T, hr], [W - S, H - T, hr], [W - S, H - a], [W, H - a], [W, H, K], [0, H, K]]], [[[S, T, hr], [W - S, T, hr], [W - S, top - tm, hr], [S, top - tm, hr]]])
  },
  7(p) {
    const { H, S, T, tight } = dims(p), W = p.width * 0.95, x = 60
    return glyph(W, [[[x, 0], [x + S + 10, 0], [W, H - T - 10, 40], [W, H], [0, H], [0, H - T], [W - S - 40, H - T, tight]]])
  },
  8(p) {
    const { H, S, T, W, K, m, hr, tm } = dims(p), n = 14
    return glyph(W,
      [[[0, 0, K], [W, 0, K], [W, m - 92, 130], [W - 32, m + 4, 70], [W - n, m + 92, 130], [W - n, H, K * 0.85], [n, H, K * 0.85], [n, m + 92, 130], [32, m + 4, 70], [0, m - 92, 130]]],
      [[[S, T, hr], [W - S, T, hr], [W - S, m - tm / 2, hr], [S, m - tm / 2, hr]], [[S + 6, m + tm / 2, hr], [W - S - 6, m + tm / 2, hr], [W - S - 6, H - T, hr], [S + 6, H - T, hr]]])
  },
  9: p => mirror(flip(glyphs[6](p), p.cap)),
})

// ------------------------------------------------------------ punctuation

const comma = (x, S) => [[x, 10, 60], [x + S * 0.3, -135, 22], [x + S * 0.7, -135, 22], [x + S, 40, 50], [x + S, S, 60], [x, S, 60]]
const bang = (p, x = 0) => { const { H, S } = dims(p); return [[x + S * 0.2, 235], [x + S * 0.8, 235], [x + S, H], [x, H]] }
const tick = (p, x = 0) => { const { H, S } = dims(p); return [[x + S * 0.22, H - 255], [x + S * 0.78, H - 255], [x + S, H], [x, H]] }

Object.assign(glyphs, {
  '.': p => glyph(p.stem, [blob(0, 0, p.stem)]),
  ',': p => glyph(p.stem, [comma(0, p.stem)]),
  ':': p => glyph(p.stem, [blob(0, 0, p.stem), blob(0, p.cap * 0.5, p.stem)]),
  ';': p => glyph(p.stem, [comma(0, p.stem), blob(0, p.cap * 0.5, p.stem)]),
  '…': p => glyph(p.stem * 3 + 120, [0, 1, 2].map(i => blob(i * (p.stem + 60), 0, p.stem))),
  '·': p => glyph(p.stem, [blob(0, p.cap / 2 - p.stem / 2, p.stem)]),
  '!': p => glyph(p.stem, [bang(p), blob(0, 0, p.stem)]),
  '¡': p => flip(glyphs['!'](p), p.cap),
  '?'(p) {
    const { H, S, T, K, hr, tm, ks } = dims(p), W = p.width * 0.9, a = 215, x = W / 2 - S / 2 - 20, y = 300
    return glyph(W, [[[x, 235], [x + S, 235], [x + S, y, 30], [W, y, ks], [W, H, K], [0, H, K], [0, H - a], [S, H - a], [S, H - T, hr], [W - S, H - T, hr], [W - S, y + tm, hr], [x, y + tm, ks]], blob(x, 0, S)])
  },
  '¿': p => mirror(flip(glyphs['?'](p), p.cap)),
  '-': p => { const { m, tm } = dims(p); return glyph(230, [rect(0, m - tm / 2, 230, m + tm / 2)]) },
  '–': p => { const { m, tm } = dims(p); return glyph(p.width, [rect(0, m - tm / 2, p.width, m + tm / 2)]) },
  '—': p => { const { m, tm } = dims(p); return glyph(700, [rect(0, m - tm / 2, 700, m + tm / 2)]) },
  _: p => glyph(450, [rect(0, -150, 450, -40)]),
  "'": p => glyph(p.stem, [tick(p)]),
  '"': p => glyph(p.stem * 2 + 50, [tick(p), tick(p, p.stem + 50)]),
  '('(p) {
    const { H, S } = dims(p), W = 235
    return glyph(W, [[[95, -100], [W, -100], [W, 0], [S, 110, 90], [S, H - 110, 90], [W, H], [W, H + 100], [95, H + 100], [0, H - 50, 90], [0, 50, 90]]])
  },
  ')': p => mirror(glyphs['('](p)),
  '['(p) {
    const { H, S } = dims(p), W = 235, t = 110
    return glyph(W, [[[0, -100], [W, -100], [W, -100 + t], [S, -100 + t], [S, H + 100 - t], [W, H + 100 - t], [W, H + 100], [0, H + 100]]])
  },
  ']': p => mirror(glyphs['['](p)),
  '/'(p) {
    const { H, S } = dims(p), W = p.width * 0.8, t = S - 15
    return glyph(W, [[[0, -70], [t, -70], [W, H + 70], [W - t, H + 70]]])
  },
  '\\': p => mirror(glyphs['/'](p)),
  '|': p => glyph(p.stem - 20, [rect(0, -100, p.stem - 20, p.cap + 100)]),
  '+'(p) {
    const { m } = dims(p), W = 350, t = 110, c = W / 2
    return glyph(W, [[[c - t / 2, m - W / 2], [c + t / 2, m - W / 2], [c + t / 2, m - t / 2], [W, m - t / 2], [W, m + t / 2], [c + t / 2, m + t / 2], [c + t / 2, m + W / 2], [c - t / 2, m + W / 2], [c - t / 2, m + t / 2], [0, m + t / 2], [0, m - t / 2], [c - t / 2, m - t / 2]]])
  },
  '=': p => { const { m } = dims(p); return glyph(350, [rect(0, m - 150, 350, m - 40), rect(0, m + 40, 350, m + 150)]) },
  '<'(p) {
    const { m, tight } = dims(p), W = 330
    return glyph(W, [[[W, m - 290], [W, m - 125], [185, m, tight], [W, m + 125], [W, m + 290], [0, m + 65], [0, m - 65]]])
  },
  '>': p => mirror(glyphs['<'](p)),
  '#'(p) {
    const { m } = dims(p), W = 470, t = 105
    return glyph(W, [rect(95, m - 260, 95 + t, m + 260)], [], [rect(W - 95 - t, m - 260, W - 95, m + 260), rect(0, m - 150, W, m - 150 + t), rect(0, m + 150 - t, W, m + 150)])
  },
  '%'(p) {
    const { H } = dims(p), W = 620, rw = 215, rh = 330, t = 72
    const ring = (x, y) => [rect(x, y, x + rw, y + rh, 90), rect(x + t, y + t, x + rw - t, y + rh - t, 30)]
    const [a, ah] = ring(0, H - rh), [b, bh] = ring(W - rw, 0)
    return glyph(W, [a, b, [[W / 2 - 170, 0], [W / 2 - 60, 0], [W / 2 + 170, H], [W / 2 + 60, H]]], [ah, bh])
  },
  '$'(p) {
    const s = latin('S', p), c = s.w / 2
    return { ...s, extra: [rect(c - 40, -80, c + 40, p.cap + 80)] }
  },
  '€'(p) {
    const c = shift(latin('C', p), 60), { m } = dims(p)
    return { ...c, w: c.w + 60, extra: [rect(0, m + 25, 300, m + 115), rect(0, m - 115, 300, m - 25)] }
  },
  '&'(p) {
    const e = glyphs[8](p), { S, tight } = dims(p)
    return { ...e, w: e.w + 90, extra: [[[e.w - S - 40, 290, tight], [e.w - 20, 290], [e.w + 90, 0], [e.w - 60, 0], [e.w - S - 40, 180, tight]]] }
  },
})
for (const [copy, of] of [['‘', "'"], ['’', "'"], ['“', '"'], ['”', '"']]) glyphs[copy] = glyphs[of]

// ---------------------------------------------------------------- accents

// Marks sit above the capitals, or hang below them. Each takes the x it is centred on.
const TOP = 745
const above = {
  '\u0301': x => [[[x - 45, TOP], [x + 30, TOP], [x + 100, TOP + 125], [x - 10, TOP + 125]]],
  '\u0300': x => [[[x - 30, TOP], [x + 45, TOP], [x + 10, TOP + 125], [x - 100, TOP + 125]]],
  '\u0302': x => [[[x - 125, TOP], [x - 45, TOP], [x, TOP + 55, 16], [x + 45, TOP], [x + 125, TOP], [x + 45, TOP + 125], [x - 45, TOP + 125]]],
  '\u030c': x => [[[x - 45, TOP], [x + 45, TOP], [x + 125, TOP + 125], [x + 45, TOP + 125], [x, TOP + 70, 16], [x - 45, TOP + 125], [x - 125, TOP + 125]]],
  '\u0308': x => [blob(x - 120, TOP, 100), blob(x + 20, TOP, 100)],
  '\u0307': x => [blob(x - 52, TOP, 104)],
  '\u0304': x => [rect(x - 120, TOP + 10, x + 120, TOP + 95)],
  '\u0303': x => [[[x - 135, TOP], [x - 55, TOP], [x - 5, TOP + 30, 30], [x + 60, TOP, 30], [x + 135, TOP], [x + 135, TOP + 75], [x + 55, TOP + 105, 30], [x + 5, TOP + 75, 30], [x - 60, TOP + 105, 30], [x - 135, TOP + 105]]],
  '\u0306': x => [[[x - 120, TOP + 125], [x - 120, TOP + 55, 40], [x - 60, TOP, 40], [x + 60, TOP, 40], [x + 120, TOP + 55, 40], [x + 120, TOP + 125], [x + 50, TOP + 125], [x + 50, TOP + 85, 20], [x - 50, TOP + 85, 20], [x - 50, TOP + 125]]],
  '\u030b': x => [...above['\u0301'](x - 70), ...above['\u0301'](x + 70)],
}
const ring = x => ({ outer: [rect(x - 85, TOP - 5, x + 85, TOP + 165, 75)], holes: [rect(x - 30, TOP + 50, x + 30, TOP + 110, 28)] })
const below = {
  '\u0327': x => [[[x - 35, 12], [x + 35, 12], [x + 75, -160, 40], [x - 75, -160, 40]]],
  '\u0326': x => [[[x - 35, -45], [x + 55, -45], [x + 20, -185, 22], [x - 55, -185, 22]]],
  '\u0328': x => [[[x - 75, 12], [x + 5, 12], [x - 10, -70, 40], [x + 60, -105, 30], [x + 60, -180], [x - 40, -180, 70], [x - 115, -90, 60]]],
}
// Where a mark is centred, for letters whose middle is not the place.
const aboveAt = { L: p => p.stem / 2, J: p => p.width * 0.9 - p.stem / 2 }
const belowAt = { A: g => g.w - 80, E: g => g.w - 70, U: g => g.w - 110, I: g => g.w / 2 + 40 }

// Builds an accented capital from its Unicode decomposition: a base letter and its marks.
function accented(char) {
  const [base, ...marks] = char.normalize('NFD')
  return p => {
    const g = glyphs[base](p), x = aboveAt[base]?.(p) ?? g.w / 2, out = { ...g, outer: [...g.outer], holes: [...g.holes], extra: [...(g.extra ?? [])], shine: [] }
    for (const mark of marks) {
      if (mark === '\u030a') { const r = ring(x); out.outer.push(...r.outer); out.holes.push(...r.holes) }
      else if (above[mark]) out.outer.push(...above[mark](x))
      else out.extra.push(...below[mark](mark === '\u0328' ? belowAt[base]?.(g) ?? g.w / 2 : g.w / 2))
    }
    return out
  }
}
const ACCENTED = 'ÀÁÂÃÄÅĀĂĄÇĆĈĊČĎÈÉÊËĒĔĖĘĚĜĞĠĢĤÌÍÎÏĨĪĬĮİĴĶĹĻĽÑŃŅŇÒÓÔÕÖŌŎŐŔŖŘŚŜŞŠȘŢŤȚÙÚÛÜŨŪŬŮŰŲŴÝŶŸŹŻŽ'
for (const char of ACCENTED) glyphs[char] = accented(char)

// Latin letters that are not a base plus a mark.
Object.assign(glyphs, {
  'Ø'(p) { const o = latin('O', p); return { ...o, extra: [[[-20, -40], [85, -40], [o.w + 20, p.cap + 40], [o.w - 85, p.cap + 40]]] } },
  'Ł'(p) { const l = shift(latin('L', p), 50), { m } = dims(p); return { ...l, w: l.w + 50, extra: [[[0, m - 95], [0, m + 15], [290, m + 125], [290, m + 15]]] } },
  'Đ'(p) { const d = shift(latin('D', p), 50), { m } = dims(p); return { ...d, w: d.w + 50, extra: [rect(0, m - 50, 250, m + 50)] } },
  'Þ'(p) {
    const { H, S, T, K, hr, inner } = dims(p), W = p.width * 0.98
    return glyph(W, [[[0, 0], [S, 0], [S, 140], [W, 140, K * 0.85], [W, 560, K * 0.85], [S, 560], [S, H], [0, H]]], [[[S, 140 + T * 0.85, inner], [W - S, 140 + T * 0.85, hr], [W - S, 560 - T * 0.85, hr], [S, 560 - T * 0.85, inner]]])
  },
  'Æ'(p) {
    const { H, T } = dims(p), e = shift(latin('E', p), 265)
    return { ...e, w: e.w + 265, extra: [[[0, 0], [145, 0], [345, H], [200, H]], rect(110, 150, 300, 150 + T * 0.9)] }
  },
  'Œ'(p) {
    const o = latin('O', p), e = shift(latin('E', p), o.w - p.stem)
    return { w: o.w - p.stem + e.w - (o.w - p.stem), outer: o.outer, holes: o.holes, extra: e.outer }
  },
  'ẞ'(p) {
    const { H, S, T, K, m, hr, tm } = dims(p), W = p.width * 1.14, slit = S + 95, n = 16
    return glyph(W, [[[0, 0], [S, 0], [S, H - T, hr], [W - S - n, H - T, hr], [W - S - n, m + tm / 2, hr], [slit, m + tm / 2], [slit, m - tm / 2], [W - S, m - tm / 2, hr], [W - S, T, hr], [slit, T], [slit, 0], [W, 0, K], [W, m - 92, 130], [W - 34, m + 4, 70], [W - n, m + 92, 130], [W - n, H, K * 0.85], [0, H, K * 0.6]]])
  },
})
glyphs['Ð'] = glyphs['Đ']

// --------------------------------------------------------------- Cyrillic

// A bowl on the lower half of a stem, as in Ь. `x` is the left edge of the stem.
const softSign = (p, x = 0) => {
  const { H, S, T, K, hr, inner } = dims(p), W = p.width * 0.95, top = 430
  return glyph(x + W, [[[x, 0], [x + W, 0, K * 0.9], [x + W, top, K * 0.9], [x + S, top], [x + S, H], [x, H]]], [[[x + S, T, inner], [x + W - S, T, hr], [x + W - S, top - T * 0.9, hr], [x + S, top - T * 0.9, inner]]])
}
// The arm and leg of K without its stem, starting at x = 0.
const chevron = (p, thick) => {
  const { H, tight } = dims(p), reach = p.width * 0.72, jx = 70, jy = H * 0.543
  const leg = (reach - jx) / jy, arm = (reach - jx) / (H - jy)
  return [[-20, (reach - thick) / leg, tight], [reach - thick, 0], [reach, 0], [jx, jy, tight], [reach, H], [reach - thick, H], [-20, H - (reach - thick) / arm, tight]]
}

Object.assign(glyphs, {
  'А': p => latin('A', p), 'В': p => latin('B', p), 'Е': p => latin('E', p), 'К': p => latin('K', p), 'М': p => latin('M', p),
  'Н': p => latin('H', p), 'О': p => latin('O', p), 'Р': p => latin('P', p), 'С': p => latin('C', p), 'Т': p => latin('T', p),
  'Х': p => latin('X', p), 'І': p => latin('I', p), 'Ј': p => latin('J', p), 'Ѕ': p => latin('S', p), 'У': p => latin('Y', p),
  'З': p => glyphs[3](p),
  'И': p => mirror(latin('N', p)),
  'Я': p => mirror(latin('R', p)),
  'Б'(p) {
    const { H, T } = dims(p), g = softSign(p), W = g.w, S = p.stem
    return glyph(W, [[...g.outer[0].slice(0, 4), [S, H - T], [W - 20, H - T], [W - 20, H], [0, H]]], g.holes)
  },
  'Г'(p) { const { H, S, T } = dims(p), W = p.width * 0.8; return glyph(W, [[[0, 0], [S, 0], [S, H - T], [W, H - T], [W, H], [0, H]]]) },
  'Ґ'(p) { const { H, S, T } = dims(p), W = p.width * 0.8; return glyph(W, [[[0, 0], [S, 0], [S, H - T], [W, H - T], [W, H + 85], [W - 95, H + 85], [W - 95, H], [0, H]]]) },
  'Д'(p) {
    const { H, S, T } = dims(p), W = p.width * 1.27, foot = 110, lean = 95, x = 40
    const sl = lean / (H - T)
    return glyph(W,
      [[[0, -foot], [foot, -foot], [foot, 0, 20], [W - foot, 0, 20], [W - foot, -foot], [W, -foot], [W, T], [W - x, T, 20], [W - x, H], [x + lean, H], [x, T, 20], [0, T]]],
      [[[x + S, T, 14], [W - x - S, T, 14], [W - x - S, H - T, 14], [x + S + sl * (H - 2 * T), H - T, 14]]])
  },
  'Л'(p) {
    const { H, S, T, hr } = dims(p), W = p.width * 1.1
    return glyph(W, [[[0, 0], [S * 0.93, 0], [S * 0.93 + 95, H - T, hr], [W - S, H - T, hr], [W - S, 0], [W, 0], [W, H], [110, H]]])
  },
  'П'(p) { const { H, S, T, W, hr } = dims(p); return glyph(W, [[[0, 0], [S, 0], [S, H - T, hr], [W - S, H - T, hr], [W - S, 0], [W, 0], [W, H], [0, H]]]) },
  'Ж'(p) {
    const { H, S } = dims(p), stem = S * 0.9, thick = S * 0.86, side = p.width * 0.72, W = 2 * side + stem
    const right = chevron(p, thick).map(([x, y, r]) => [x + side + stem, y, r])
    const left = chevron(p, thick).map(([x, y, r]) => [side - x, y, r])
    return glyph(W, [right, left], [], [rect(side - 8, 0, side + stem + 8, H)])
  },
  'Ф'(p) {
    const { H, S, K } = dims(p), W = p.width * 1.45, t = 125, c = W / 2, stem = S * 0.92
    return glyph(W, [rect(0, 105, W, H - 105, K * 0.9)], [rect(t, 105 + t * 0.85, W - t, H - 105 - t * 0.85, 40)], [rect(c - stem / 2, 0, c + stem / 2, H)])
  },
  'Ц'(p) {
    const { H, S, T, W, hr } = dims(p), tail = 75
    return glyph(W + tail, [[[0, 0], [W - 35, 0], [W - 35, -115], [W + tail, -115], [W + tail, T], [W, T, 20], [W, H], [W - S, H], [W - S, T, hr], [S, T, hr], [S, H], [0, H]]])
  },
  'Ч'(p) {
    const { H, S, T, W, K, hr } = dims(p), y = 265
    return glyph(W, [[[W - S, 0], [W, 0], [W, H], [W - S, H], [W - S, y + T, hr], [S, y + T, hr], [S, H], [0, H], [0, y, K * 0.8], [W - S, y]]])
  },
  'Ш'(p) {
    const { H, S, T, hr } = dims(p), gap = 100, W = 3 * S + 2 * gap, c = W / 2
    return glyph(W, [[[0, 0], [W, 0], [W, H], [W - S, H], [W - S, T, hr], [c + S / 2, T, hr], [c + S / 2, H], [c - S / 2, H], [c - S / 2, T, hr], [S, T, hr], [S, H], [0, H]]])
  },
  'Щ'(p) {
    const { T } = dims(p), g = glyphs['Ш'](p), W = g.w, tail = 75
    return glyph(W + tail, [[[0, 0], [W - 35, 0], [W - 35, -115], [W + tail, -115], [W + tail, T], [W, T, 20], ...g.outer[0].slice(2)]])
  },
  'Ь': p => softSign(p),
  'Ъ'(p) {
    const { H, T, tight } = dims(p), flag = 95, g = softSign(p, flag)
    return glyph(g.w, [[...g.outer[0].slice(0, 5), [0, H], [0, H - T], [flag, H - T, tight]]], g.holes)
  },
  'Ы'(p) { const g = softSign(p), { H, S } = dims(p), x = g.w + 55; return glyph(x + S, [...g.outer, rect(x, 0, x + S, H)], g.holes) },
  'Є'(p) { const c = latin('C', p), { S, m, tm } = dims(p); return { ...c, extra: [rect(S - 12, m - tm / 2, S + 135, m + tm / 2)] } },
  'Э': p => mirror(glyphs['Є'](p)),
  'Ю'(p) {
    const { H, S, m, tm } = dims(p), o = shift(latin('O', p), S + 75)
    return { w: o.w + S + 75, outer: [rect(0, 0, S, H), ...o.outer], holes: o.holes, extra: [rect(S - 12, m - tm / 2, S + 75 + 12, m + tm / 2)] }
  },
  'Џ'(p) {
    const { H, S, T, W, hr } = dims(p), c = W / 2
    return glyph(W, [[[0, 0], [c - 55, 0], [c - 55, -115], [c + 55, -115], [c + 55, 0], [W, 0], [W, H], [W - S, H], [W - S, T, hr], [S, T, hr], [S, H], [0, H]]])
  },
})
for (const char of 'ЁЙЇЎЃЌ') glyphs[char] = accented(char)

// ------------------------------------------------------------------ Greek

Object.assign(glyphs, {
  'Α': p => latin('A', p), 'Β': p => latin('B', p), 'Ε': p => latin('E', p), 'Ζ': p => latin('Z', p), 'Η': p => latin('H', p),
  'Ι': p => latin('I', p), 'Κ': p => latin('K', p), 'Μ': p => latin('M', p), 'Ν': p => latin('N', p), 'Ο': p => latin('O', p),
  'Ρ': p => latin('P', p), 'Τ': p => latin('T', p), 'Υ': p => latin('Y', p), 'Χ': p => latin('X', p),
  'Γ': p => glyphs['Г'](p), 'Π': p => glyphs['П'](p), 'Φ': p => glyphs['Ф'](p),
  'Λ': p => flip(latin('V', p), p.cap),
  'Δ'(p) {
    const { H, S, T } = dims(p), W = p.width * 1.2, c = W / 2, flat = 170, sl = (W - flat) / 2 / H, leg = S * 0.93
    const top = (c - leg) / sl
    return glyph(W, [[[0, 0], [W, 0], [W - sl * H, H], [sl * H, H]]], [[[leg + sl * T, T, 14], [W - leg - sl * T, T, 14], [c, top, 20]]])
  },
  'Θ'(p) { const o = latin('O', p), { S, m } = dims(p); return { ...o, extra: [rect(S - 12, m - 45, o.w - S + 12, m + 45)] } },
  'Ξ'(p) { const { H, T, m } = dims(p), W = p.width * 0.95; return glyph(W, [rect(0, 0, W, T), rect(45, m - T * 0.45, W - 45, m + T * 0.45), rect(0, H - T, W, H)]) },
  'Σ'(p) {
    const { H, T, m, tight } = dims(p), W = p.width * 0.98, thick = 175
    return glyph(W, [[[0, 0], [W, 0], [W, T], [thick, T], [thick + 125, m, tight], [thick, H - T], [W, H - T], [W, H], [0, H], [0, H - T - 30], [125, m], [0, T + 30]]])
  },
  'Ψ'(p) {
    const { H, T } = dims(p), arm = 125, stem = 140, gap = 95, W = 2 * arm + stem + 2 * gap, c = W / 2, y = 225
    return glyph(W, [[[c - stem / 2, 0], [c + stem / 2, 0], [c + stem / 2, y, 20], [W, y, 110], [W, H], [W - arm, H], [W - arm, y + T, 30], [c + stem / 2, y + T, 30], [c + stem / 2, H], [c - stem / 2, H], [c - stem / 2, y + T, 30], [arm, y + T, 30], [arm, H], [0, H], [0, y, 110], [c - stem / 2, y, 20]]])
  },
  'Ω'(p) {
    const { H, S, T, K, hr } = dims(p), W = p.width * 1.12, x = 42
    return glyph(W, [[[0, 0], [x + S, 0], [x + S, H - T, hr], [W - x - S, H - T, hr], [W - x - S, 0], [W, 0], [W, T], [W - x, T, 20], [W - x, H, K], [x, H, K], [x, T, 20], [0, T]]])
  },
})

// -------------------------------------------------------------- building

glyphs.drop = p => glyph(2 * 0.335 * p.cap, [])

/** Rounded contours for one glyph: {w, contours, holes, extra}. */
export function buildGlyph(key, params = {}) {
  const p = { ...defaults, ...params }
  if (key === 'drop') { const r = 0.335 * p.cap; return { w: 2 * r, contours: [drop(r, p.cap + 20, r)], holes: [], extra: [] } }
  const g = glyphs[key](p)
  // Every polygon runs counter-clockwise before rounding, whatever mirroring it went through.
  const ccw = poly => (area(poly) < 0 ? [...poly].reverse() : poly)
  return {
    w: g.w,
    contours: g.outer.map(poly => goo(ccw(poly), p)),
    holes: g.holes.map(poly => goo(ccw(poly), { ...p, hole: true })),
    extra: (g.extra ?? []).map(poly => goo(ccw(poly), p)),
  }
}

/** The characters each glyph is typed with: itself, and its lowercase where that is one character. */
export function charactersFor(key) {
  if (key === 'drop') return ['•', '🩸']
  const lower = key.toLowerCase(), extra = { I: ['ı'], Σ: ['ς'], ' ': ['\u00a0'] }[key] ?? []
  return [key, ...(lower !== key && [...lower].length === 1 ? [lower] : []), ...extra]
}
