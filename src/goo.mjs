// Liquid geometry for Blood. Pure math, no Runery imports, so the same
// outlines can feed Runery, SVG previews and Figma.
//
// A glyph is drawn as straight-sided polygons. `goo` then rounds every
// corner: convex corners get a small radius (a soft edge), concave corners
// get a larger fillet (the meniscus where two strokes of liquid meet).
// A vertex is [x, y] or [x, y, r] to override its radius.
// A contour is {start: [x, y], segs: [['L', x, y] | ['C', x1, y1, x2, y2, x, y]]}.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
const len = v => Math.hypot(v[0], v[1])

function signedArea(pts) {
  let a = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length]
    a += p[0] * q[1] - q[0] * p[1]
  }
  return a / 2
}

export function goo(points, { round = 28, fillet = 40, swell = 0, hole = false } = {}) {
  const pts = points.filter((p, i) => {
    const q = points[(i + 1) % points.length]
    return len(sub(p, q)) > 1e-6
  })
  const n = pts.length
  const ccw = signedArea(pts) > 0
  const corners = pts.map((b, i) => {
    const a = pts[(i - 1 + n) % n], c = pts[(i + 1) % n]
    const ua = sub(a, b), uc = sub(c, b)
    const la = len(ua), lc = len(uc)
    const u = [ua[0] / la, ua[1] / la], v = [uc[0] / lc, uc[1] / lc]
    const phi = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])))
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
    const convex = ccw ? cross > 0 : cross < 0
    const r = b[2] ?? (convex ? round : fillet)
    const straight = Math.PI - phi < 0.02 || r <= 0
    const tan = Math.tan(phi / 2)
    return { b, u, v, la, lc, phi, tan, t: straight ? 0 : r / tan }
  })
  // Two neighbouring corners share one edge. Shrink both when they ask for more than it has.
  const scale = corners.map(() => 1)
  corners.forEach((k, i) => {
    const j = (i + 1) % n, want = k.t + corners[j].t
    if (want > k.lc) {
      const s = k.lc / want
      scale[i] = Math.min(scale[i], s)
      scale[j] = Math.min(scale[j], s)
    }
  })
  const ends = corners.map((k, i) => {
    const t = k.t * scale[i]
    return {
      t, h: t < 1e-6 ? 0 : (4 / 3) * Math.tan((Math.PI - k.phi) / 4) * t * k.tan,
      inn: [k.b[0] + k.u[0] * t, k.b[1] + k.u[1] * t],
      out: [k.b[0] + k.v[0] * t, k.b[1] + k.v[1] * t],
    }
  })
  // Each straight run bows towards the outside of the ink by up to `swell`
  // units, like ink that has spread. Corner arcs leave along the bowed
  // direction, so every join stays tangent.
  const side = (ccw ? 1 : -1) * (hole ? -1 : 1)
  const runs = ends.map((e, i) => {
    const to = ends[(i + 1) % n].inn, v = sub(to, e.out), L = len(v)
    const d = corners[i].v
    if (L < 1e-6) return { L: 0, leave: d, arrive: d }
    const bow = Math.min(swell, L * 0.03)
    const sin = Math.min(0.5, (4 * bow) / L), cos = Math.sqrt(1 - sin * sin)
    const nx = d[1] * side, ny = -d[0] * side
    return {
      L, to,
      leave: [d[0] * cos + nx * sin, d[1] * cos + ny * sin],
      arrive: [d[0] * cos - nx * sin, d[1] * cos - ny * sin],
    }
  })
  const start = ends[0].out
  const segs = []
  for (let i = 0; i < n; i++) {
    const e = ends[i], r = runs[i], j = (i + 1) % n, next = ends[j]
    if (r.L) {
      if (swell > 0) {
        segs.push(['C',
          e.out[0] + r.leave[0] * r.L / 3, e.out[1] + r.leave[1] * r.L / 3,
          r.to[0] - r.arrive[0] * r.L / 3, r.to[1] - r.arrive[1] * r.L / 3,
          r.to[0], r.to[1]])
      } else segs.push(['L', r.to[0], r.to[1]])
    }
    if (next.t) {
      const after = runs[j]
      segs.push(['C',
        next.inn[0] + r.arrive[0] * next.h, next.inn[1] + r.arrive[1] * next.h,
        next.out[0] - after.leave[0] * next.h, next.out[1] - after.leave[1] * next.h,
        next.out[0], next.out[1]])
    }
  }
  return { start, segs }
}

// A drip hanging from a bottom edge that runs left to right at height y.
// Spread its vertices into the polygon between the two ends of that edge.
// It leaves the edge with a fillet, narrows to a neck and ends in a round bead.
export function drip(x, y, w, length) {
  if (length < 1) return []
  const long = Math.max(length, w * 1.25)
  const bead = w * 0.47, neck = w * 0.3
  const yNeck = y - (long - bead) * 0.55
  return [
    [x - w * 0.62, y, w * 0.5],
    [x - neck, yNeck, long],
    [x - bead, y - long, bead],
    [x + bead, y - long, bead],
    [x + neck, yNeck, long],
    [x + w * 0.62, y, w * 0.5],
  ]
}

// The drop itself: a pointed top that swells into a round belly.
export function drop(cx, top, r) {
  const k = 0.5523 * r, cy = r, tip = 14
  return {
    start: [cx + tip, top - tip * 1.3],
    segs: [
      ['C', cx + r * 0.2, top - (top - cy) * 0.28, cx + r, cy + (top - cy) * 0.42, cx + r, cy],
      ['C', cx + r, cy - k, cx + k, 0, cx, 0],
      ['C', cx - k, 0, cx - r, cy - k, cx - r, cy],
      ['C', cx - r, cy + (top - cy) * 0.42, cx - r * 0.2, top - (top - cy) * 0.28, cx - tip, top - tip * 1.3],
      ['C', cx - tip * 0.5, top - tip * 0.3, cx + tip * 0.5, top - tip * 0.3, cx + tip, top - tip * 1.3],
    ],
  }
}

// SVG path data. Font space has y up, SVG has y down, so y flips around `top`.
export function toSvg(contours, dx = 0, top = 0) {
  const f = n => Math.round(n * 100) / 100
  return contours.map(c => {
    const X = x => f(x + dx), Y = y => f(top - y)
    let d = `M${X(c.start[0])} ${Y(c.start[1])}`
    for (const s of c.segs) {
      d += s[0] === 'L'
        ? `L${X(s[1])} ${Y(s[2])}`
        : `C${X(s[1])} ${Y(s[2])} ${X(s[3])} ${Y(s[4])} ${X(s[5])} ${Y(s[6])}`
    }
    return d + 'Z'
  }).join('')
}
