export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a))

export const remap = (v: number, a: number, b: number, c: number, d: number) => lerp(c, d, invLerp(a, b, v))

export const smoothstep = (t: number) => {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

export const easeInOutCubic = (t: number) => {
  const x = clamp(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t), 5)

export const easeInOutQuad = (t: number) => {
  const x = clamp(t)
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
}

/** Deterministic PRNG (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mixHex(a: string, b: string, t: number) {
  const [r1, g1, b1] = parseHex(a)
  const [r2, g2, b2] = parseHex(b)
  const k = clamp(t)
  const r = Math.round(lerp(r1, r2, k))
  const g = Math.round(lerp(g1, g2, k))
  const bl = Math.round(lerp(b1, b2, k))
  return `rgb(${r},${g},${bl})`
}

export type RGBA = [number, number, number, number]

export function mixRgba(a: RGBA, b: RGBA, t: number): RGBA {
  const k = clamp(t)
  return [
    lerp(a[0], b[0], k),
    lerp(a[1], b[1], k),
    lerp(a[2], b[2], k),
    lerp(a[3], b[3], k),
  ]
}

export function rgba(c: RGBA) {
  return `rgba(${c[0].toFixed(1)},${c[1].toFixed(1)},${c[2].toFixed(1)},${c[3].toFixed(3)})`
}

export function hexRgba(hex: string, alpha: number): RGBA {
  const [r, g, b] = parseHex(hex)
  return [r, g, b, alpha]
}

/** Sample a piecewise-linear multi-stop gradient (hex colors) at t in [0,1]. */
export function sampleGradient(stops: string[], t: number) {
  const x = clamp(t) * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(x))
  return mixHex(stops[i], stops[i + 1], x - i)
}

export const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0')

export const formatMSS = (totalSeconds: number) => {
  const s = Math.max(0, Math.floor(totalSeconds))
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`
}

/** Smooth 1D value noise from summed sines; cheap, deterministic, loop friendly. */
export function wobble(t: number, phases: number[]) {
  let v = 0
  for (let i = 0; i < phases.length; i++) {
    const f = 1 + i * 0.618
    v += Math.sin(t * f * Math.PI + phases[i] * (i + 1)) / (i + 1)
  }
  return v / Math.max(1, phases.length * 0.68)
}

/** Quadratic bezier helpers. */
export function quadPoint(p0: number[], c: number[], p1: number[], t: number) {
  const u = 1 - t
  return [
    u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
    u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
  ] as const
}

export function quadTangent(p0: number[], c: number[], p1: number[], t: number) {
  const dx = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0])
  const dy = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1])
  return Math.atan2(dy, dx)
}
