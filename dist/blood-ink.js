// blood-ink.js: turns a heading into glossy, stippled liquid.
//
//   <link rel="stylesheet" href="blood.css">
//   <script type="module" src="blood-ink.js"></script>
//   <h1 data-blood-ink>BLOOD</h1>
//
// The text stays real text. The script picks the best level the browser can do:
//   flat    the font alone (also what shows before the script runs)
//   filter  an SVG filter: rounded surface, reflection, still stipple
//   flow    the same filter with the stipple drifting
//   grains  WebGL2: every dot is a particle sized by the light on it
// Force a level with data-blood-ink="filter" (or flat, flow, grains).
// The ink takes the text's CSS colour, so any colour works, on dark or pale pages.
// People who ask for reduced motion get still versions.

const PAPER = [0.97, 0.951, 0.912]
const instances = new WeakMap()
const turns = new WeakMap() // counts calls per element, so a slow start can tell it was overtaken
// The element's CSS colour as [r, g, b], each 0 to 1. A canvas reads any colour syntax.
function colourOf(el) {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = getComputedStyle(el).color
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function canGrains() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    return !!gl && !!gl.getExtension('EXT_color_buffer_float')
  } catch { return false }
}

// Apply a level to an element. Returns the level that was actually used.
export async function ink(el, level = el.dataset.bloodInk || 'auto') {
  clear(el)
  const turn = turns.get(el)
  if (level === 'auto' || level === '') level = canGrains() ? 'grains' : still() ? 'filter' : 'flow'
  // data-blood-ink-level says the element is ready. blood.css keeps marked text invisible until it is there.
  if (level === 'flat') { el.dataset.bloodInkLevel = level; return level }
  await document.fonts.ready
  if (turns.get(el) !== turn) return level
  let instance = null
  if (level === 'grains') {
    try { instance = grains(el) } catch (error) { console.warn('blood-ink: no WebGL grains, using the filter.', error); level = 'flow' }
  }
  if (!instance) instance = filtered(el, level === 'flow' && !still())
  instances.set(el, instance)
  el.dataset.bloodInkLevel = level
  return level
}

export function clear(el) {
  turns.set(el, (turns.get(el) || 0) + 1)
  instances.get(el)?.destroy()
  instances.delete(el)
}

// Runs a callback on every animation frame while the element is on screen.
function whileVisible(el, tick) {
  let raf = 0, visible = false
  const loop = now => { tick(now); raf = requestAnimationFrame(loop) }
  const seen = new IntersectionObserver(entries => {
    visible = entries.some(e => e.isIntersecting)
    cancelAnimationFrame(raf)
    if (visible) raf = requestAnimationFrame(loop)
  })
  seen.observe(el)
  return () => { seen.disconnect(); cancelAnimationFrame(raf) }
}

// ---------------------------------------------------------------- SVG filter

let filterCount = 0

// The filter works in CSS pixels, so its blur and depth are scaled to the font size.
// The grain keeps one size in pixels whatever the size of the text.
function filtered(el, moving) {
  const size = parseFloat(getComputedStyle(el).fontSize), k = size / 1000
  const id = `blood-ink-${++filterCount}`, TILE = 256
  // The stipple has two colours: the ink itself, and the ink in shadow.
  const colour = colourOf(el), low = colour.map(c => +(c * 0.32).toFixed(3)), high = colour.map(c => +(c * 0.95).toFixed(3))
  const ramp = (lo, hi) => `${lo} ${lo} ${lo} ${lo} ${(lo + hi) / 2} ${hi} ${hi} ${hi} ${hi}`
  const holder = document.createElement('div')
  holder.innerHTML = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="${9 * k}" result="edge"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="${30 * k}" result="dome"/>
  <feComposite in="edge" in2="dome" operator="arithmetic" k1="0" k2="0.45" k3="0.55" k4="0" result="height"/>
  <feDiffuseLighting in="height" surfaceScale="${30 * k}" diffuseConstant="1" lighting-color="#fff" result="shade"><feDistantLight azimuth="225" elevation="50"/></feDiffuseLighting>
  <feTurbulence x="0" y="0" width="${TILE}" height="${TILE}" type="fractalNoise" baseFrequency="0.45" numOctaves="2" seed="7" stitchTiles="stitch" result="noise"/>
  <feColorMatrix in="noise" x="0" y="0" width="${TILE}" height="${TILE}" type="matrix" values="0 0 0 2.4 -0.7  0 0 0 2.4 -0.7  0 0 0 2.4 -0.7  0 0 0 0 1" result="g"/>
  <feOffset in="g" x="0" y="0" width="${TILE}" height="${TILE}" dx="0" dy="0" result="a"/>
  <feOffset in="g" x="0" y="0" width="${TILE}" height="${TILE}" dx="0" dy="-${TILE}" result="b"/>
  <feMerge x="0" y="0" width="${TILE}" height="${TILE}" result="tile"><feMergeNode in="g"/><feMergeNode in="a"/><feMergeNode in="b"/></feMerge>
  <feTile in="tile" result="grey"/>
  <feComposite in="shade" in2="grey" operator="arithmetic" k1="0" k2="1" k3="0.8" k4="-0.62" result="mixed"/>
  <feComponentTransfer in="mixed" result="dots">
    <feFuncR type="table" tableValues="${ramp(low[0], high[0])}"/><feFuncG type="table" tableValues="${ramp(low[1], high[1])}"/><feFuncB type="table" tableValues="${ramp(low[2], high[2])}"/>
  </feComponentTransfer>
  <feSpecularLighting in="height" surfaceScale="${30 * k}" specularConstant="1.7" specularExponent="60" lighting-color="#fff3ec" result="spec"><feDistantLight azimuth="225" elevation="58"/></feSpecularLighting>
  <feComponentTransfer in="spec" result="band"><feFuncA type="table" tableValues="0 0 0.15 0.9 1 1"/></feComponentTransfer>
  <feMerge result="lit"><feMergeNode in="dots"/><feMergeNode in="band"/></feMerge>
  <feComposite in="lit" in2="SourceAlpha" operator="in"/>
</filter></svg>`
  const svg = holder.firstChild
  document.body.append(svg)
  const before = el.style.filter
  el.style.filter = `url(#${id})`
  let stop = () => {}
  if (moving) {
    // The grain tile slides down by its own height, wraps round, and never shows a seam.
    const [a, b] = svg.querySelectorAll('feOffset'), SPEED = 9 // px a second
    stop = whileVisible(el, now => {
      const dy = ((now / 1000) * SPEED) % TILE
      a.setAttribute('dy', dy.toFixed(2))
      b.setAttribute('dy', (dy - TILE).toFixed(2))
    })
  }
  return { destroy() { stop(); svg.remove(); el.style.filter = before } }
}

// ------------------------------------------------------------- WebGL2 grains

const QUAD = `#version 300 es
in vec2 corner; out vec2 uv;
void main() { uv = corner * .5 + .5; gl_Position = vec4(corner, 0., 1.); }`

const BLUR = `#version 300 es
precision highp float;
uniform sampler2D src; uniform vec2 step; uniform float sigma;
in vec2 uv; out vec4 o;
void main() {
  float sum = 0., weight = 0.;
  for (int i = -96; i <= 96; i++) {
    float x = float(i), w = exp(-.5 * x * x / (sigma * sigma));
    sum += texture(src, uv + step * x).r * w; weight += w;
  }
  o = vec4(sum / weight);
}`

// r: the height of the liquid. g: the crisp shape of the letters.
const FIELD = `#version 300 es
precision highp float;
uniform sampler2D shape, edge, dome, wide;
in vec2 uv; out vec4 o;
void main() { o = vec4(.3 * texture(edge, uv).r + .4 * texture(dome, uv).r + .3 * texture(wide, uv).r, texture(shape, uv).r, 0., 1.); }`

// The light on the liquid at one point: rgb is its colour, a its brightness.
const LIGHT = `
uniform sampler2D field; uniform vec2 texel; uniform float bump; uniform vec3 tint;
const vec3 PAPER = vec3(${PAPER});
vec4 lightAt(vec2 p) {
  vec2 d = texel * 1.5;
  vec2 slope = vec2(texture(field, p + vec2(d.x, 0.)).r - texture(field, p - vec2(d.x, 0.)).r,
                    texture(field, p + vec2(0., d.y)).r - texture(field, p - vec2(0., d.y)).r);
  vec3 n = normalize(vec3(-slope * bump, 1.));
  float sun = max(0., dot(n, normalize(vec3(-.55, .65, .52))));
  float rim = pow(1. - n.z, 2.);
  vec3 r = 2. * n * n.z - vec3(0., 0., 1.);
  float glint = max(0., dot(r, normalize(vec3(-.5, .6, .62))));
  // One main reflection from the upper left, and a fainter sheen along left and top edges.
  float spec = 1.1 * pow(glint, 9.) + .7 * pow(glint, 60.)
             + .55 * pow(max(0., dot(r, normalize(vec3(-.8, .12, .6)))), 14.)
             + .55 * pow(max(0., dot(r, normalize(vec3(-.12, .8, .6)))), 14.);
  float bright = .38 + .85 * pow(sun, 1.4) + .15 * rim;
  // A pale light from below right picks out the far edges.
  float back = pow(max(0., dot(n, normalize(vec3(.6, -.6, .25)))), 2.);
  vec3 red = tint * (.62 + .38 * bright) + mix(tint, vec3(1.), .3) * back * .35;
  return vec4(mix(red, PAPER, smoothstep(.25, .9, spec)), bright + .5 * spec);
}`

// Under the grains: dark wine, with the glossy parts painted solid.
const FILL = `#version 300 es
precision highp float;
${LIGHT}
in vec2 uv; out vec4 o;
void main() {
  vec4 lit = lightAt(uv);
  float gloss = smoothstep(.95, 1.2, lit.a);
  vec3 base = mix(tint * (.21 + .16 * lit.a), lit.rgb, gloss);
  o = vec4(base, 1.) * texture(field, uv).g;
}`

// One grain. It circles slowly round its home, in step with its neighbours, and
// its size follows the light where it is now. Its random share of size is its
// own, so it never flickers.
const GRAIN_VERTEX = `#version 300 es
precision highp float;
${LIGHT}
uniform vec2 resolution; uniform float time, pitch, reach;
layout(location=0) in vec2 home; layout(location=1) in vec2 chance;
flat out vec3 mark; flat out vec3 colour;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float wave(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
void main() {
  vec2 px = home * resolution;
  float phase = 6.2832 * wave(px / (reach * 14.));
  vec2 swirl = vec2(cos(time * .55 + phase), sin(time * .55 + phase))
             + .45 * vec2(cos(-time * .9 + phase * 1.7 + chance.y * 2.), sin(-time * .9 + phase * 1.7 + chance.y * 2.));
  px += swirl * reach;
  vec2 p = px / resolution;
  vec4 lit = lightAt(p);
  float wet = smoothstep(.35, .75, texture(field, p).g);
  float side = pitch * clamp(lit.a + .4 * (chance.x - .5), .2, 1.15) * wet;
  mark = vec3(px, side); colour = lit.rgb;
  gl_PointSize = side > 0. ? ceil(side) + 2. : 0.;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`

// A grain is a small square with soft edges.
const GRAIN_FRAGMENT = `#version 300 es
precision highp float;
flat in vec3 mark; flat in vec3 colour; out vec4 o;
void main() {
  vec2 cover = clamp(.5 * mark.z - abs(gl_FragCoord.xy - mark.xy) + .5, 0., min(1., mark.z));
  o = vec4(colour, 1.) * cover.x * cover.y;
}`

function program(gl, vertex, fragment) {
  const make = (type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source); gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
    return shader
  }
  const p = gl.createProgram()
  gl.attachShader(p, make(gl.VERTEX_SHADER, vertex)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, fragment))
  gl.bindAttribLocation(p, 0, vertex === QUAD ? 'corner' : 'home')
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
  const uniform = {}
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(p, i).name
    uniform[name] = gl.getUniformLocation(p, name)
  }
  return { p, uniform }
}

// Draws the element's text, white on clear, exactly where the browser laid it out.
function drawText(el, width, height, dpr) {
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  const ctx = canvas.getContext('2d'), style = getComputedStyle(el), box = el.getBoundingClientRect()
  ctx.scale(dpr, dpr)
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.fillStyle = '#fff'
  const metrics = ctx.measureText('H'), up = metrics.fontBoundingBoxAscent, down = metrics.fontBoundingBoxDescent
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    let at = 0
    for (const char of node.data) {
      range.setStart(node, at); range.setEnd(node, at += char.length)
      const r = range.getClientRects()[0]
      if (r && r.width) ctx.fillText(char, r.left - box.left, r.top - box.top + (r.height * up) / (up + down))
    }
  }
  return { canvas, ctx }
}

function grains(el) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('WebGL2 with float targets is not available')

  const blur = program(gl, QUAD, BLUR), field = program(gl, QUAD, FIELD)
  const fill = program(gl, QUAD, FILL), grain = program(gl, GRAIN_VERTEX, GRAIN_FRAGMENT)
  const quad = gl.createVertexArray(), cloud = gl.createVertexArray()
  gl.bindVertexArray(quad)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const cloudBuffer = gl.createBuffer()
  gl.bindVertexArray(cloud)
  gl.bindBuffer(gl.ARRAY_BUFFER, cloudBuffer)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0)
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8)

  const texture = (w, h, source) => {
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    if (source) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source) }
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  const frame = gl.createFramebuffer()
  let textures = [], count = 0, size = 0, dpr = 1, pitch = 1, colour = [1, 0, 0]

  // Everything that depends on the text and its size: the height of the liquid and where the grains live.
  function build() {
    textures.forEach(t => gl.deleteTexture(t)); textures = []
    const box = el.getBoundingClientRect()
    dpr = Math.min(devicePixelRatio || 1, 2)
    const w = canvas.width = Math.max(2, Math.round(box.width * dpr)), h = canvas.height = Math.max(2, Math.round(box.height * dpr))
    size = parseFloat(getComputedStyle(el).fontSize) * dpr
    colour = colourOf(el)
    const { canvas: text, ctx } = drawText(el, w, h, dpr)
    const shape = texture(w, h, text)
    const pass = (prog, target, inputs, set) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0)
      gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.useProgram(prog.p)
      Object.entries(inputs).forEach(([name, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(prog.uniform[name], i) })
      set?.()
      gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const blurred = sigma => {
      const across = texture(w, h), both = texture(w, h)
      pass(blur, across, { src: shape }, () => { gl.uniform2f(blur.uniform.step, 1 / w, 0); gl.uniform1f(blur.uniform.sigma, sigma) })
      pass(blur, both, { src: across }, () => { gl.uniform2f(blur.uniform.step, 0, 1 / h); gl.uniform1f(blur.uniform.sigma, sigma) })
      gl.deleteTexture(across)
      return both
    }
    const edge = blurred(Math.min(32, size * 0.009)), dome = blurred(Math.min(32, size * 0.03)), wide = blurred(Math.min(32, size * 0.055))
    const liquid = texture(w, h)
    pass(field, liquid, { shape, edge, dome, wide })
    for (const t of [edge, dome, wide, shape]) gl.deleteTexture(t)
    textures = [liquid]

    // Grains start on a jittered grid, so they are evenly spread like a stipple, and only where there is ink.
    pitch = Math.max(1.6, Math.min(2.2, (size / dpr) * 0.009)) * dpr
    const alpha = ctx.getImageData(0, 0, w, h).data, homes = []
    let seed = 7
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let y = 0; y < h; y += pitch) for (let x = 0; x < w; x += pitch) {
      const px = x + random() * pitch, py = y + random() * pitch
      if (px < w && py < h && alpha[(Math.floor(py) * w + Math.floor(px)) * 4 + 3] > 96) homes.push(px / w, 1 - py / h, random(), random())
    }
    count = Math.min(homes.length / 4, 150000)
    gl.bindBuffer(gl.ARRAY_BUFFER, cloudBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(homes), gl.STATIC_DRAW)
  }

  function draw(now) {
    const w = canvas.width, h = canvas.height
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures[0])
    for (const prog of [fill, grain]) {
      gl.useProgram(prog.p)
      gl.uniform1i(prog.uniform.field, 0)
      gl.uniform2f(prog.uniform.texel, 1 / w, 1 / h)
      gl.uniform1f(prog.uniform.bump, size * 0.05)
      gl.uniform3f(prog.uniform.tint, ...colour)
      if (prog === fill) { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); continue }
      gl.uniform2f(prog.uniform.resolution, w, h)
      gl.uniform1f(prog.uniform.time, still() ? 0 : now / 1000)
      gl.uniform1f(prog.uniform.pitch, pitch)
      gl.uniform1f(prog.uniform.reach, size * 0.012)
      gl.bindVertexArray(cloud); gl.drawArrays(gl.POINTS, 0, count)
    }
  }

  // The canvas sits over the text. The text itself turns clear but stays selectable and readable by screen readers.
  const before = { position: el.style.position, fill: el.style.webkitTextFillColor }
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
  el.style.webkitTextFillColor = 'transparent'
  el.prepend(canvas)
  build()
  const stop = whileVisible(el, draw)
  draw(0)
  let pending = 0
  const resized = new ResizeObserver(() => { clearTimeout(pending); pending = setTimeout(() => { build(); draw(performance.now()) }, 120) })
  resized.observe(el)
  return {
    destroy() {
      stop(); resized.disconnect(); clearTimeout(pending); canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      el.style.position = before.position; el.style.webkitTextFillColor = before.fill
    },
  }
}

// Upgrade everything marked in the page.
if (typeof document !== 'undefined') {
  const start = () => document.querySelectorAll('[data-blood-ink]').forEach(el => ink(el))
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start)
  else start()
}
