// Letter skeletons for Blood: straight-sided polygons in font units
// (1000 per em, baseline 0, y up). `goo` rounds them into liquid.
// Outer polygons run counter-clockwise, so a bottom edge runs left to right.
import { goo, drip, drop } from './goo.mjs'

export const defaults = {
  cap: 700,     // cap height
  stem: 150,    // vertical stroke
  bar: 125,     // horizontal stroke
  width: 410,   // width of a round letter such as O
  bowl: 150,    // outer radius of round corners
  round: 26,    // radius of a convex corner
  fillet: 44,   // radius of a concave corner, where strokes meet
  swell: 0,     // how far straight edges bow outwards, like spread ink
  drip: 0,      // scales every drip, 0 removes them
  gloss: 22,    // width of the highlight streak, 0 removes it
  glossInset: 36, // distance of the highlight from the edge of the stroke
}

const inner = 14

// A highlight: a round-ended streak from one point to another.
const streak = (x0, y0, x1, y1, w) => {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1
  const nx = (-dy / l) * w / 2, ny = (dx / l) * w / 2, r = w / 2
  return [[x0 + nx, y0 + ny, r], [x0 - nx, y0 - ny, r], [x1 - nx, y1 - ny, r], [x1 + nx, y1 + ny, r]]
}
const bead = (cx, cy, d) => [[cx - d / 2, cy - d / 2, d / 2], [cx + d / 2, cy - d / 2, d / 2], [cx + d / 2, cy + d / 2, d / 2], [cx - d / 2, cy + d / 2, d / 2]]
// The gloss on an upright stem whose left edge is at x: a long streak with a bead above it.
const stemShine = (p, x, top, bottom) => {
  const c = x + p.glossInset + p.gloss / 2
  return [streak(c, top - 62, c, bottom, p.gloss), bead(c, top - 36, p.gloss * 1.2)]
}
// The gloss on a round shoulder: the bead sits on the curve of the corner.
const bowlShine = (p, x, top, bottom, K) => {
  const c = x + p.glossInset + p.gloss / 2, k = (K - p.glossInset - p.gloss / 2) * Math.SQRT1_2
  return [streak(c, top - K - 10, c, bottom, p.gloss), bead(x + K - k, top - K + k, p.gloss * 1.2)]
}

// The gloss on a slanted stroke whose left edge runs from (x0, y0) up to (x1, y1).
const slantShine = (p, x0, y0, x1, y1, top, bottom) => {
  const at = y => x0 + ((x1 - x0) * (y - y0)) / (y1 - y0) + p.glossInset + p.gloss / 2 + 6
  return [streak(at(top - 70), top - 70, at(bottom), bottom, p.gloss), bead(at(top - 36), top - 36, p.gloss * 1.2)]
}

export const letters = {
  A(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 1.17, c = W / 2
    const leg = S * 0.93, flat = 200, sl = (W - flat) / 2 / H
    const yb = 150, yt = yb + T * 0.92, apex = (c - leg) / sl
    return {
      w: W,
      outer: [[[0, 0], [leg, 0], [leg + sl * yb, yb], [W - leg - sl * yb, yb], [W - leg, 0], [W, 0], [W - sl * H, H], [sl * H, H]]],
      holes: [[[leg + sl * yt, yt, inner], [W - leg - sl * yt, yt, inner], [c, apex, 20]]],
      shine: slantShine(p, 0, 0, sl * H, H, H, H * 0.42),
    }
  },
  B(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, m = H / 2, hr = K - S + 44
    return {
      w: W,
      outer: [[[0, 0], [W, 0, K], [W, m - 92, 130], [W - 34, m + 4, 70], [W - 16, m + 92, 130], [W - 16, H, K * 0.85], [0, H]]],
      holes: [
        [[S, T, inner], [W - S, T, hr], [W - S, m - T / 2, hr], [S, m - T / 2, inner]],
        [[S, m + T / 2, inner], [W - S - 16, m + T / 2, hr], [W - S - 16, H - T, hr], [S, H - T, inner]],
      ],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  C(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, hr = K - S + 44, a = 235
    return {
      w: W,
      outer: [[[0, 0, K], [W, 0, K], [W, a], [W - S, a], [W - S, T, hr], [S, T, hr], [S, H - T, hr], [W - S, H - T, hr], [W - S, H - a], [W, H - a], [W, H, K], [0, H, K]]],
      holes: [],
      shine: bowlShine(p, 0, H, H * 0.42, K),
    }
  },
  D(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, hr = K - S + 44
    return {
      w: W,
      outer: [[[0, 0], [W, 0, K], [W, H, K], [0, H]]],
      holes: [[[S, T, inner], [W - S, T, hr], [W - S, H - T, hr], [S, H - T, inner]]],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  E(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 0.85, m = H / 2, tm = T * 0.9, arm = W - 36
    return {
      w: W,
      outer: [[[0, 0], [W, 0], [W, T], [S, T], [S, m - tm / 2], [arm, m - tm / 2], [arm, m + tm / 2], [S, m + tm / 2], [S, H - T], [W, H - T], [W, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  F(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 0.83, m = H / 2, tm = T * 0.9, arm = W - 36
    return {
      w: W,
      outer: [[[0, 0], [S, 0], [S, m - tm / 2 - 20], [arm, m - tm / 2 - 20], [arm, m + tm / 2 - 20], [S, m + tm / 2 - 20], [S, H - T], [W, H - T], [W, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  G(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, hr = K - S + 44, a = 235
    const top = H / 2 + 20, tm = T * 0.85, spur = W / 2 + 5
    return {
      w: W,
      outer: [[[0, 0, K], [W, 0, K], [W, top], [spur, top], [spur, top - tm], [W - S, top - tm, 20], [W - S, T, hr], [S, T, hr], [S, H - T, hr], [W - S, H - T, hr], [W - S, H - a], [W, H - a], [W, H, K], [0, H, K]]],
      holes: [],
      shine: bowlShine(p, 0, H, H * 0.42, K),
    }
  },
  H(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 1.03, m = H / 2, tm = T * 0.92
    return {
      w: W,
      outer: [[[0, 0], [S, 0], [S, m - tm / 2], [W - S, m - tm / 2], [W - S, 0], [W, 0], [W, H], [W - S, H], [W - S, m + tm / 2], [S, m + tm / 2], [S, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  I(p) {
    const { cap: H, stem: S } = p
    return { w: S, outer: [[[0, 0], [S, 0], [S, H], [0, H]]], holes: [], shine: stemShine(p, 0, H, H * 0.42) }
  },
  J(p) {
    const { cap: H, stem: S, bar: T, bowl: K } = p, W = p.width * 0.9, a = 235
    return {
      w: W,
      outer: [[[0, 0, K * 0.85], [W, 0, K * 0.85], [W, H], [W - S, H], [W - S, T, 30], [S, T, 30], [S, a], [0, a]]],
      holes: [],
      shine: stemShine(p, W - S, H, H * 0.42),
    }
  },
  K(p) {
    // The arm and the leg are as thick as the stem, measured across the page, and each
    // runs parallel to itself. The joins keep a small radius so the notches stay open.
    const { cap: H, stem: S } = p, W = p.width * 1.12, tight = 16
    const jx = S + 70, jy = H * 0.543
    const leg = (W + 6 - jx) / jy, arm = (W - 4 - jx) / (H - jy)
    const yLeg = (W + 6 - S - S) / leg, yArm = H - (W - 4 - S - S) / arm
    return {
      w: W,
      outer: [[[0, 0], [S, 0], [S, yLeg, tight], [W + 6 - S, 0], [W + 6, 0], [jx, jy, tight], [W - 4, H], [W - 4 - S, H], [S, yArm, tight], [S, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  L(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 0.8
    return { w: W, outer: [[[0, 0], [W, 0], [W, T + 15], [S, T + 15], [S, H], [0, H]]], holes: [], shine: stemShine(p, 0, H, H * 0.42) }
  },
  M(p) {
    // Wide, with diagonals that run parallel to themselves, so the two inner notches and the middle one stay open.
    const { cap: H, stem: S } = p, W = p.width * 1.62, c = W / 2, sm = S * 0.9, tight = 16
    const join = H * 0.67, slope = (c - 45 - sm) / join, top = sm + 50, dip = H - (c - top) / slope
    return {
      w: W,
      outer: [[[0, 0], [sm, 0], [sm, join, tight], [c - 45, 0], [c + 45, 0], [W - sm, join, tight], [W - sm, 0], [W, 0], [W, H], [W - top, H], [c, dip, tight], [top, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  N(p) {
    const { cap: H, stem: S } = p, W = p.width * 1.15, sn = S * 0.9, tight = 16
    return {
      w: W,
      outer: [[[0, 0], [sn, 0], [sn, 450, tight], [W - sn, 0], [W, 0], [W, H], [W - sn, H], [W - sn, 250, tight], [sn, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  O(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, hr = K - S + 44
    return {
      w: W,
      outer: [[[0, 0, K], [W, 0, K], [W, H, K], [0, H, K]]],
      holes: [[[S, T, hr], [W - S, T, hr], [W - S, H - T, hr], [S, H - T, hr]]],
      shine: bowlShine(p, 0, H, H * 0.42, K),
    }
  },
  P(p) {
    const { cap: H, stem: S, bar: T, bowl: K } = p, W = p.width * 0.98, hr = K - S + 44, yb = 250
    return {
      w: W,
      outer: [[[0, 0], [S, 0], [S, yb], [W, yb, K * 0.9], [W, H, K * 0.9], [0, H]]],
      holes: [[[S, yb + T * 0.9, inner], [W - S, yb + T * 0.9, hr], [W - S, H - T, hr], [S, H - T, inner]]],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  Q(p) {
    const o = letters.O(p), W = p.width
    return { ...o, extra: [[[W * 0.5, 175], [W * 0.5 + 100, 175], [W + 24, -78], [W - 84, -78]]] }
  },
  R(p) {
    const { cap: H, stem: S, bar: T, bowl: K } = p, W = p.width * 1.02, m = H / 2, hr = K - S + 44
    return {
      w: W,
      outer: [[[0, 0], [S, 0], [S, 290], [W - S - 6, 290], [W - S + 8, 0], [W + 8, 0], [W - 6, m - 100, 110], [W - 36, m + 4, 70], [W - 16, m + 92, 130], [W - 16, H, K * 0.85], [0, H]]],
      holes: [[[S, m + T / 2, inner], [W - S - 16, m + T / 2, hr], [W - S - 16, H - T, hr], [S, H - T, inner]]],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  S(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, m = H / 2, hr = K - S + 44, a = 215, tm = T * 0.88, ks = K * 0.75
    return {
      w: W,
      outer: [[[0, 0, K], [W, 0, K], [W, m + tm / 2, ks], [S, m + tm / 2, hr], [S, H - T, hr], [W - S, H - T, hr], [W - S, H - a], [W, H - a], [W, H, K], [0, H, K], [0, m - tm / 2, ks], [W - S, m - tm / 2, hr], [W - S, T, hr], [S, T, hr], [S, a], [0, a]]],
      holes: [],
      shine: bowlShine(p, 0, H, m + 20, K),
    }
  },
  T(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 0.95, c = W / 2
    return {
      w: W,
      outer: [[[c - S / 2, 0], [c + S / 2, 0], [c + S / 2, H - T], [W, H - T], [W, H], [0, H], [0, H - T], [c - S / 2, H - T]]],
      holes: [],
      shine: stemShine(p, c - S / 2, H, H * 0.42),
    }
  },
  U(p) {
    const { cap: H, stem: S, bar: T, width: W, bowl: K } = p, hr = K - S + 44
    return {
      w: W,
      outer: [[[0, 0, K], [W, 0, K], [W, H], [W - S, H], [W - S, T, hr], [S, T, hr], [S, H], [0, H]]],
      holes: [],
      shine: stemShine(p, 0, H, H * 0.42),
    }
  },
  V(p) {
    const { cap: H, stem: S } = p, W = p.width * 1.12, c = W / 2
    return {
      w: W,
      outer: [[[c - 52, 0], [c + 52, 0], [W, H], [W - S, H], [c, 300, 20], [S, H], [0, H]]],
      holes: [],
      shine: slantShine(p, c - 52, 0, 0, H, H, H * 0.45),
    }
  },
  W(p) {
    const { cap: H, stem: S } = p, W = p.width * 1.7, c = W / 2, x1 = W * 0.279, x2 = W - x1, b = 50, sw = S * 0.93
    return {
      w: W,
      outer: [[[x1 - b, 0], [x1 + b, 0], [c, 480, 24], [x2 - b, 0], [x2 + b, 0], [W, H], [W - sw, H], [x2, 330, 20], [c + 70, H], [c - 70, H], [x1, 330, 20], [sw, H], [0, H]]],
      holes: [],
      shine: slantShine(p, x1 - b, 0, 0, H, H, H * 0.45),
    }
  },
  X(p) {
    // Wide enough, and with strokes thin enough, that all four notches stay open.
    const { cap: H, stem: S } = p, W = p.width * 1.18, c = W / 2, m = H / 2, sd = S, tight = 16
    const sl = (W - sd) / H, y0 = (W - 2 * sd) / (2 * sl)
    return {
      w: W,
      outer: [[[0, 0], [sd, 0], [c, y0, tight], [W - sd, 0], [W, 0], [W - sl * m, m, tight], [W, H], [W - sd, H], [c, H - y0, tight], [sd, H], [0, H], [sl * m, m, tight]]],
      holes: [],
      shine: slantShine(p, sl * m, m, 0, H, H, m + 90),
    }
  },
  Y(p) {
    const { cap: H, stem: S } = p, W = p.width * 1.1, c = W / 2, arm = S * 1.07
    return {
      w: W,
      outer: [[[c - S / 2, 0], [c + S / 2, 0], [c + S / 2, 290], [W, H], [W - arm, H], [c, 440, 20], [arm, H], [0, H], [c - S / 2, 290]]],
      holes: [],
      shine: slantShine(p, c - S / 2, 290, 0, H, H, 420),
    }
  },
  Z(p) {
    const { cap: H, stem: S, bar: T } = p, W = p.width * 0.95, sd = S * 1.17
    const y = H - p.glossInset - p.gloss / 2
    return {
      w: W,
      outer: [[[0, 0], [W, 0], [W, T], [sd, T], [W, H - T], [W, H], [0, H], [0, H - T], [W - sd, H - T], [0, T]]],
      holes: [],
      shine: [streak(84, y, W * 0.62, y, p.gloss), bead(48, y, p.gloss * 1.2)],
    }
  },
}

// Rounded contours for one letter: {w, contours, holes, shine}.
// `shine` holds the highlights. Cut them out of the ink for a one-colour
// font, or draw them on top in a second colour.
export function build(key, params = {}) {
  const p = { ...defaults, ...params }
  const flat = { ...p, swell: 0 }
  if (key === 'drop') {
    const r = 0.335 * p.cap
    const shine = p.gloss ? [streak(r * 0.42, r * 0.8, r * 0.58, r * 1.5, p.gloss * 1.2), bead(r * 0.7, r * 1.8, p.gloss * 1.3)] : []
    return { w: 2 * r, contours: [drop(r, p.cap + 20, r)], extra: [], holes: [], shine: shine.map(poly => goo(poly, flat)) }
  }
  const g = letters[key](p)
  return {
    w: g.w,
    contours: g.outer.map(poly => goo(poly, p)),
    extra: (g.extra ?? []).map(poly => goo(poly, p)),
    holes: g.holes.map(poly => goo(poly, { ...p, hole: true })),
    shine: p.gloss ? (g.shine ?? []).map(poly => goo(poly, flat)) : [],
  }
}
