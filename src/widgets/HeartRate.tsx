import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { clamp, seeded } from '../lib/util'
import { useUid, type WidgetProps } from './types'

const COUNT = 32
const X0 = 10
const X1 = 430
const FLOOR = 163
const HMAX = 78
const BAR_W = 7

const BASE = [
  0.27, 0.52, 0.6, 0.55, 0.66, 0.7, 0.62, 0.57, 0.54, 0.66, 0.72, 0.62, 0.48, 0.44, 0.2, 0.42,
  0.55, 0.65, 0.62, 0.74, 0.93, 0.86, 0.76, 0.72, 0.8, 0.72, 0.6, 0.55, 0.38, 0.64, 0.78, 0.95,
]

const XS = BASE.map((_, i) => X0 + (i / (COUNT - 1)) * (X1 - X0))

const ZONES = [
  { x: 2, w: 78.4, fill: '#2f5cdb' },
  { x: 92.4, w: 78.4, fill: '#2c9a7c' },
  { x: 182.8, w: 78.4, fill: '#f23a6f' },
  { x: 273.2, w: 78.4, fill: '#a8622c' },
  { x: 363.6, w: 78.4, fill: '#8e2d3f' },
]

export function HeartRate({ mode }: WidgetProps) {
  const uid = useUid()
  const hero = mode === 'hero'
  const barRefs = useRef<Array<SVGRectElement | null>>([])
  const phase = useRef(0)
  const numTimer = useRef(0.6)
  const randRef = useRef(seeded(hero ? 0xbea7 : 0x51ee))
  const [bpm, setBpm] = useState(hero ? 130 : 131)
  const bpmRef = useRef(hero ? 130 : 131)

  useFrame((dt) => {
    phase.current += dt
    const t = phase.current
    for (let i = 0; i < COUNT; i++) {
      const el = barRefs.current[i]
      if (!el) continue
      const sample = i + t * 4
      const index = Math.floor(sample)
      const mix = sample - index
      const h = BASE[index % COUNT] * (1 - mix) + BASE[(index + 1) % COUNT] * mix
      const height = 10 + 12 * (0.5 + 0.5 * Math.sin(sample * 2.3))
      el.setAttribute('y', String(clamp(FLOOR - h * HMAX + 7, 83, FLOOR - height)))
      el.setAttribute('height', height.toFixed(2))
    }

    numTimer.current -= dt
    if (numTimer.current <= 0) {
      numTimer.current = hero ? 0.5 + randRef.current() * 0.35 : 0.7 + randRef.current() * 0.5
      const next = 126 + Math.round(randRef.current() * 14)
      if (next !== bpmRef.current) {
        bpmRef.current = next
        setBpm(next)
      }
    }
  })

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a86" />
          <stop offset="0.5" stopColor="#ff3a70" />
          <stop offset="1" stopColor="#ff2a63" />
        </linearGradient>
      </defs>

      {/* header */}
      <path
        d="M18 61 C18 61 3 51 3 38.5 C3 31.5 8 28 13.5 28 C16.2 28 18 29.5 18 31.5 C18 29.5 19.8 28 22.5 28 C28 28 33 31.5 33 38.5 C33 51 18 61 18 61 Z"
        fill="#ff336d"
      />
      <text x={42} y={62} fill="#f4f4f5">
        <tspan fontSize={52} fontWeight={700} letterSpacing={-2} className="num">
          {bpm}
        </tspan>
        <tspan dx={8} fontSize={26} fontWeight={500} fill="#cdd1d6">
          bpm
        </tspan>
      </text>
      <text x={438} y={60} textAnchor="end" fontSize={31} fontWeight={600} letterSpacing={-0.4} fill="#ff3b6f">
        Zone 3
      </text>

      {/* guides */}
      <g stroke="rgba(255,255,255,0.075)" strokeWidth={1}>
        {XS.map((x, i) => (
          <line key={i} x1={x} y1={83} x2={x} y2={164} />
        ))}
      </g>

      {/* bars */}
      <g fill={`url(#${uid}-bar)`}>
        {BASE.map((b, i) => (
          <rect
            key={i}
            ref={(el) => {
              barRefs.current[i] = el
            }}
            x={XS[i] - BAR_W / 2}
            y={FLOOR - b * HMAX}
            width={BAR_W}
            height={14}
            rx={BAR_W / 2}
          />
        ))}
      </g>

      {/* zones */}
      <g>
        {ZONES.map((z, i) => (
          <rect key={i} x={z.x} y={182} width={z.w} height={12} rx={6} fill={z.fill} />
        ))}
        <circle cx={231} cy={188} r={7.6} fill="#f5f5f6" stroke="#0a0a0b" strokeWidth={3.6} className="hr-knob" />
      </g>
    </svg>
  )
}
