import { useMemo, useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { clamp, easeInOutCubic } from '../lib/util'
import { useUid, type WidgetProps } from './types'

const TANK_Y = 112.5
const TANK_H = 86
const TANK_W = 440
const TANK_BOTTOM = TANK_Y + TANK_H

const HERO_LOOP = 3.2
const LEVEL_KEYS: Array<[number, number]> = [
  [0, 0.16],
  [0.24, 0.16],
  [0.46, 0.2],
  [0.6, 0.2],
  [1.34, 0.64],
  [HERO_LOOP, 0.64],
]

function heroLevel(t: number) {
  const x = t % HERO_LOOP
  for (let i = 0; i < LEVEL_KEYS.length - 1; i++) {
    const [t0, v0] = LEVEL_KEYS[i]
    const [t1, v1] = LEVEL_KEYS[i + 1]
    if (x <= t1) {
      if (v0 === v1) return v1
      return v0 + (v1 - v0) * easeInOutCubic((x - t0) / (t1 - t0))
    }
  }
  return 0.64
}

const BUBBLES = [
  { x: 38, y: 150, r: 3.2, d: 6.2, delay: -1.2 },
  { x: 64, y: 184, r: 2.2, d: 7.4, delay: -4.1 },
  { x: 90, y: 134, r: 1.8, d: 5.6, delay: -2.6 },
  { x: 116, y: 170, r: 2.8, d: 6.8, delay: -5.2 },
  { x: 144, y: 146, r: 1.7, d: 7.8, delay: -0.4 },
  { x: 172, y: 182, r: 2.4, d: 6.4, delay: -3.3 },
  { x: 196, y: 132, r: 2.0, d: 5.9, delay: -1.9 },
  { x: 222, y: 162, r: 3.0, d: 7.1, delay: -4.6 },
  { x: 248, y: 142, r: 1.8, d: 6.6, delay: -2.2 },
  { x: 272, y: 178, r: 2.3, d: 7.6, delay: -5.7 },
  { x: 298, y: 136, r: 2.1, d: 6.1, delay: -0.9 },
  { x: 324, y: 168, r: 2.9, d: 6.9, delay: -3.8 },
  { x: 352, y: 148, r: 1.9, d: 7.2, delay: -1.5 },
  { x: 378, y: 180, r: 2.5, d: 6.3, delay: -4.9 },
  { x: 402, y: 154, r: 1.7, d: 7.9, delay: -2.9 },
  { x: 424, y: 172, r: 2.2, d: 5.8, delay: -0.2 },
]

const TICKS = Array.from({ length: 19 }, (_, i) => ({
  x: (i + 1) * 22,
  h: (i + 1) % 4 === 0 ? 21 : 10,
}))

function wave(x: number, phase: number) {
  const edge = (offset: number) => x + 13 * Math.sin(phase + offset)
  return `M0 ${TANK_Y} H${edge(0)} C${edge(1.4) + 15} 139 ${edge(3.5) - 16} 165 ${edge(5.4)} ${TANK_BOTTOM} H0Z`
}

export function Water({ mode }: WidgetProps) {
  const uid = useUid()
  const hero = mode === 'hero'
  const [p, setP] = useState(hero ? 0.16 : 0.64)
  const pRef = useRef(p)
  const phase = useRef(0)
  const gradient = useRef<SVGLinearGradientElement>(null)
  const clipRef = useRef<SVGPathElement>(null)
  const backRef = useRef<SVGPathElement>(null)

  useFrame((dt) => {
    phase.current += dt
    const next = hero ? heroLevel(phase.current) : 0.64
    if (hero) {
      const rounded = Math.round(next * 200) / 200
      if (rounded !== pRef.current) {
        pRef.current = rounded
        setP(rounded)
      }
    }
    const x = clamp(next) * TANK_W
    gradient.current?.setAttribute('x2', String(x + 10))
    clipRef.current?.setAttribute('d', wave(x, phase.current * 4))
    backRef.current?.setAttribute('d', wave(x + 3, phase.current * 4 + 2.8))
  })

  const liters = (p * 2.5).toFixed(1)
  const pct = Math.round(p * 100)
  const clipId = `${uid}-wave`
  const tankClipId = `${uid}-tank-clip`

  const defs = useMemo(
    () => (
      <defs>
        <clipPath id={tankClipId}>
          <rect x={0} y={TANK_Y} width={TANK_W} height={TANK_H} rx={TANK_H / 2} />
        </clipPath>
        <clipPath id={clipId}>
          <path ref={clipRef} />
        </clipPath>
        <linearGradient id={`${uid}-drop`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#7ae6f8" />
          <stop offset="0.55" stopColor="#48cdf3" />
          <stop offset="1" stopColor="#2fb2ea" />
        </linearGradient>
        <linearGradient id={`${uid}-tank`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c3f5c" />
          <stop offset="0.5" stopColor="#12304a" />
          <stop offset="1" stopColor="#0d263d" />
        </linearGradient>
        <radialGradient id={`${uid}-tankglow`} cx="0.08" cy="0.5" r="0.55">
          <stop offset="0" stopColor="#3a7199" stopOpacity="0.5" />
          <stop offset="1" stopColor="#2a577a" stopOpacity="0" />
        </radialGradient>
        <linearGradient ref={gradient} id={`${uid}-water`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="290" y2="0">
          <stop offset="0" stopColor="#2a55f1" />
          <stop offset="0.16" stopColor="#2f7bf4" />
          <stop offset="0.36" stopColor="#37aef4" />
          <stop offset="0.58" stopColor="#46d3f5" />
          <stop offset="0.8" stopColor="#61e5f6" />
          <stop offset="1" stopColor="#82effa" />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.17" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#001a3a" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id={`${uid}-back`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3d9ff7" />
          <stop offset="1" stopColor="#2a7cee" />
        </linearGradient>
      </defs>
    ),
    [clipId, tankClipId, uid],
  )

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      {defs}

      {/* header */}
      <path
        d="M20 35 C20 35 35 52 35 61 A15 15 0 1 1 5 61 C5 52 20 35 20 35 Z"
        fill={`url(#${uid}-drop)`}
      />
      <text x={52} y={80} fontSize={57.5} fontWeight={650} letterSpacing={-2.8} fill="#f4f4f5" className="num">
        {liters}
      </text>
      <text x={148} y={80} fontSize={34} fontWeight={450} letterSpacing={-0.6} fill="#bcbcc1">
        /2.5 L
      </text>
      <text
        x={440}
        y={79}
        textAnchor="end"
        fontSize={38.5}
        fontWeight={650}
        letterSpacing={-1.2}
        fill="#4fd8f2"
        className="num"
      >
        {pct}%
      </text>

      {/* tank */}
      <g clipPath={`url(#${tankClipId})`}>
        <rect x={0} y={TANK_Y} width={TANK_W} height={TANK_H} fill={`url(#${uid}-tank)`} />
        <rect x={0} y={TANK_Y} width={TANK_W} height={TANK_H} fill={`url(#${uid}-tankglow)`} />

        {/* ruler ticks over the empty part of the tank */}
        <g fill="rgba(156,196,222,0.4)">
          {TICKS.map((tk, i) => (
            <rect key={i} x={tk.x - 1.25} y={TANK_BOTTOM - 2.5 - tk.h} width={2.5} height={tk.h} rx={1.25} />
          ))}
        </g>

        {/* trailing wave crest peeking behind the front edge */}
        <path ref={backRef} fill={`url(#${uid}-back)`} />

        {/* liquid body */}
        <g clipPath={`url(#${clipId})`}>
          <rect x={0} y={TANK_Y} width={TANK_W} height={TANK_H} fill={`url(#${uid}-water)`} />
          <rect x={0} y={TANK_Y} width={TANK_W} height={TANK_H} fill={`url(#${uid}-sheen)`} />
          {BUBBLES.map((b, i) => (
            <g
              key={i}
              className="water-bubble"
              style={{
                animationDuration: `${b.d}s`,
                animationDelay: `${b.delay}s`,
              }}
            >
              <circle
                cx={b.x}
                cy={b.y}
                r={b.r * 0.62}
                fill="rgba(255,255,255,0.05)"
                stroke="rgba(225,248,255,0.6)"
                strokeWidth={Math.max(0.65, b.r * 0.32)}
              />
              <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.3} r={b.r * 0.22} fill="rgba(255,255,255,0.55)" />
            </g>
          ))}
          <g fill="rgba(6,38,80,0.5)">
            {TICKS.map((tk, i) => (
              <rect key={i} x={tk.x - 1.25} y={TANK_BOTTOM - 2.5 - tk.h} width={2.5} height={tk.h} rx={1.25} />
            ))}
          </g>
        </g>
      </g>

      {/* rim highlight */}
      <rect
        x={0.8}
        y={TANK_Y + 0.8}
        width={TANK_W - 1.6}
        height={TANK_H - 1.6}
        rx={(TANK_H - 1.6) / 2}
        fill="none"
        stroke="rgba(150,205,240,0.2)"
        strokeWidth={1.6}
      />
    </svg>
  )
}
