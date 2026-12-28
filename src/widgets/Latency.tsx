import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { seeded } from '../lib/util'
import { useUid, type WidgetProps } from './types'

const N = 74
const X0 = 6
const X1 = 432
const FLOOR = 168
const AMP = 94

const ANCHORS: Array<[number, number]> = [
  [0, 0.1],
  [0.03, 0.21],
  [0.06, 0.14],
  [0.09, 0.27],
  [0.12, 0.22],
  [0.15, 0.34],
  [0.18, 0.29],
  [0.21, 0.35],
  [0.24, 0.24],
  [0.27, 0.3],
  [0.3, 0.45],
  [0.33, 0.58],
  [0.36, 0.46],
  [0.39, 0.66],
  [0.42, 0.9],
  [0.45, 0.58],
  [0.48, 0.97],
  [0.51, 0.59],
  [0.54, 0.54],
  [0.57, 0.5],
  [0.6, 0.32],
  [0.63, 0.27],
  [0.66, 0.38],
  [0.69, 0.53],
  [0.72, 0.44],
  [0.75, 0.59],
  [0.78, 0.5],
  [0.81, 0.56],
  [0.84, 0.47],
  [0.87, 0.55],
  [0.9, 0.61],
  [0.93, 0.52],
  [0.96, 0.63],
  [1, 0.58],
]

function anchorAt(t: number) {
  for (let i = 0; i < ANCHORS.length - 1; i++) {
    const [a, va] = ANCHORS[i]
    const [b, vb] = ANCHORS[i + 1]
    if (t <= b) {
      const k = (t - a) / (b - a)
      return va + (vb - va) * k
    }
  }
  return ANCHORS[ANCHORS.length - 1][1]
}

const BASE: number[] = (() => {
  const rand = seeded(0xa11ce)
  return Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1)
    const jitter = (rand() - 0.5) * 0.075 + (i % 2 === 0 ? 0.012 : -0.012)
    return Math.max(0.06, anchorAt(t) + jitter)
  })
})()

const XS = BASE.map((_, i) => X0 + (i / (N - 1)) * (X1 - X0))

export function Latency({ mode }: WidgetProps) {
  const uid = useUid()
  const hero = mode === 'hero'
  const lineRef = useRef<SVGPathElement>(null)
  const areaRef = useRef<SVGPathElement>(null)
  const tipRef = useRef<SVGGElement>(null)
  const phase = useRef(0)
  const [ms, setMs] = useState(42)
  const shownMs = useRef(42)
  const amp = hero ? 1.3 : 1

  useFrame((dt) => {
    phase.current += dt
    const t = phase.current
    let d = ''
    let lastY = FLOOR
    for (let i = 0; i < N; i++) {
      const wob = (Math.sin(t * 1.7 + i * 0.62) * 0.02 + Math.sin(t * 1.13 - i * 0.31) * 0.013) * amp
      const v = BASE[i] + wob
      const y = FLOOR - Math.max(0.03, v) * AMP
      const x = XS[i]
      lastY = y
      d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
    }
    lineRef.current?.setAttribute('d', d)
    areaRef.current?.setAttribute('d', `${d}L${X1} ${FLOOR}L${X0} ${FLOOR}Z`)
    tipRef.current?.setAttribute('transform', `translate(${X1} ${lastY.toFixed(2)})`)

    const next = Math.round(42 + Math.sin(t * 1.45) * 3.4 + Math.sin(t * 0.7) * 1.6)
    if (next !== shownMs.current) {
      shownMs.current = next
      setMs(next)
    }
  })

  const gridX = [4, 112, 220, 328, 436]

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-area`} gradientUnits="userSpaceOnUse" x1="0" y1="84" x2="0" y2="170">
          <stop offset="0" stopColor="#4fc4f6" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="#4fc4f6" stopOpacity="0.17" />
          <stop offset="1" stopColor="#4fc4f6" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* header */}
      <polyline
        points="2,40 8.6,40 13.6,26 19.6,52 24.6,40 34,40"
        fill="none"
        stroke="#4fc3f7"
        strokeWidth={3.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x={43} y={54} fill="#f4f4f5">
        <tspan fontSize={54} fontWeight={700} letterSpacing={-2} className="num">
          {ms}
        </tspan>
        <tspan dx={8} fontSize={28} fontWeight={500} fill="#d3d6da">
          ms
        </tspan>
      </text>
      <text x={438} y={52} textAnchor="end" fontSize={27} fontWeight={550} fill="#d3d6da">
        API <tspan fill="#4fc3f7" fontWeight={600}>p95</tspan>
      </text>

      {/* grid */}
      <g stroke="rgba(255,255,255,0.22)" strokeWidth={1.3} strokeDasharray="2.6 4.8">
        {gridX.map((x) => (
          <line key={x} x1={x} y1={61} x2={x} y2={171} />
        ))}
      </g>

      <path ref={areaRef} fill={`url(#${uid}-area)`} />
      <path
        ref={lineRef}
        fill="none"
        stroke="#4fc3f7"
        strokeWidth={3.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* live tip */}
      <g ref={tipRef}>
        <circle r={11.5} fill="rgba(79,196,247,0.17)" />
        <circle r={7.6} fill="rgba(79,196,247,0.3)" className="lat-pulse" />
        <circle r={5.6} fill="#4fc3f7" />
        <circle r={2.8} fill="#f2fbff" />
      </g>

      {/* axis labels */}
      <g fontSize={25} fontWeight={500} fill="#b7bbc1">
        <text x={2} y={194}>09:09</text>
        <text x={220} y={194} textAnchor="middle">09:39</text>
        <text x={438} y={194} textAnchor="end">10:09</text>
      </g>
    </svg>
  )
}
