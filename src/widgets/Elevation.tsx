import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { seeded } from '../lib/util'
import { useUid, type WidgetProps } from './types'

const COUNT = 58
const X0 = 4
const X1 = 436
const FLOOR = 163
const HMAX = 88
const BAR_W = 4.3

const ANCHORS: Array<[number, number]> = [
  [0, 0.15],
  [0.08, 0.2],
  [0.2, 0.27],
  [0.3, 0.42],
  [0.4, 0.62],
  [0.48, 0.78],
  [0.56, 0.8],
  [0.64, 0.42],
  [0.72, 0.24],
  [0.8, 0.3],
  [0.88, 0.46],
  [0.94, 0.7],
  [1, 0.97],
]

function anchorAt(t: number) {
  for (let i = 0; i < ANCHORS.length - 1; i++) {
    const [a, va] = ANCHORS[i]
    const [b, vb] = ANCHORS[i + 1]
    if (t <= b) return va + ((vb - va) * (t - a)) / (b - a)
  }
  return ANCHORS[ANCHORS.length - 1][1]
}

const BASE = (() => {
  const rand = seeded(0xe1e7)
  return Array.from({ length: COUNT }, (_, i) => {
    const t = i / (COUNT - 1)
    const v = anchorAt(t) + (rand() - 0.5) * 0.05 + (i % 2 === 0 ? 0.008 : -0.008)
    return Math.max(0.1, Math.min(1, v))
  })
})()

const XS = BASE.map((_, i) => X0 + (i / (COUNT - 1)) * (X1 - X0))

export function Elevation({ mode }: WidgetProps) {
  const uid = useUid()
  const hero = mode === 'hero'
  const [meters, setMeters] = useState(438)
  const meterRef = useRef(438)
  const timer = useRef(0.8)
  const randRef = useRef(seeded(hero ? 0xe1e0 : 0x1234))

  useFrame((dt) => {
    timer.current -= dt
    if (timer.current <= 0) {
      timer.current = hero ? 0.55 + randRef.current() * 0.4 : 0.8 + randRef.current() * 0.6
      const next = 436 + Math.round(randRef.current() * 4)
      if (next !== meterRef.current) {
        meterRef.current = next
        setMeters(next)
      }
    }
  })

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d2f75a" />
          <stop offset="0.6" stopColor="#c6f13f" />
          <stop offset="1" stopColor="#b2e334" />
        </linearGradient>
      </defs>

      {/* header */}
      <path
        d="M3 50 L14 29 L21 41 L28 24 L39 50 Z"
        fill="none"
        stroke="#c8f23f"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x={48} y={62} fill="#f4f4f5">
        <tspan fontSize={52} fontWeight={700} letterSpacing={-2} className="num">
          {meters}
        </tspan>
        <tspan dx={7} fontSize={27} fontWeight={500} fill="#ccd0d5">
          m
        </tspan>
      </text>
      <text x={438} y={60} textAnchor="end" fontSize={30} fontWeight={600} letterSpacing={-0.5} fill="#c8f23f">
        Elevation
      </text>

      {/* faint guides */}
      <g stroke="rgba(255,255,255,0.1)" strokeWidth={1.2}>
        <line x1={12} y1={78} x2={12} y2={165} />
        <line x1={184} y1={78} x2={184} y2={165} />
        <line x1={429} y1={78} x2={429} y2={165} />
      </g>

      {/* bars */}
      <g fill={`url(#${uid}-bar)`}>
        {BASE.map((b, i) => {
          const h = b * HMAX
          const last = i === COUNT - 1
          return (
            <rect
              key={i}
              className="elev-bar"
              x={XS[i] - BAR_W / 2}
              y={FLOOR - h}
              width={BAR_W}
              height={h}
              rx={BAR_W / 2}
              fill={last ? '#f4f4f6' : undefined}
              style={{ animationDelay: `${-i * 0.09}s`, animationDuration: `${2.4 + (i % 5) * 0.28}s` }}
            />
          )
        })}
      </g>

      {/* labels */}
      <g fontSize={26} fontWeight={500} fill="#b7bbc1">
        <text x={2} y={204}>
          −30 min
        </text>
        <text x={184} y={204} textAnchor="middle">
          −15
        </text>
        <text x={438} y={204} textAnchor="end" fill="#d7dade">
          Now
        </text>
      </g>
    </svg>
  )
}
