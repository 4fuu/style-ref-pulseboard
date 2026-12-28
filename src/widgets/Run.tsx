import { useMemo, useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { formatMSS, seeded } from '../lib/util'
import { useUid, type WidgetProps } from './types'

const TILE = { x: 204, y: 16, w: 234, h: 196, r: 24 }

const ROUTE_POINTS: Array<[number, number]> = [
  [23.8, 152.5],
  [60.1, 145.2],
  [46.5, 100.3],
  [106.3, 85.8],
  [100, 49.5],
  [157.4, 28.4],
  [170.6, 89.8],
  [200.7, 83.2],
  [213.2, 123.8],
  [152.8, 140.6],
  [140.6, 98.3],
  [118.5, 105],
]

const ROUTE_D = ROUTE_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
const RIVER = 'M -14 28 C 26 32 60 48 71 82 C 78 106 76 127 97 139 C 124 152 174 142 216 134 L 256 124'

interface Block {
  x: number
  y: number
  w: number
  h: number
  fill: string
}

const BLOCKS: Block[] = (() => {
  const rand = seeded(0x3337)
  const list: Block[] = []
  const stepX = 39
  const stepY = 31
  const bw = 30
  const bh = 22
  for (let gy = -5; gy <= 8; gy++) {
    for (let gx = -5; gx <= 8; gx++) {
      const r = rand()
      let fill = '#1a344c'
      if (r < 0.15) fill = '#1e5a41'
      else if (r < 0.26) fill = '#1b5140'
      else if (r < 0.5) fill = '#163049'
      else if (r < 0.72) fill = '#132a40'
      else if (r < 0.86) fill = '#1c3952'
      list.push({ x: gx * stepX, y: gy * stepY, w: bw, h: bh, fill })
    }
  }
  return list
})()

export function Run(_props: WidgetProps) {
  const uid = useUid()
  const [seconds, setSeconds] = useState(26 * 60 + 42)
  const [distance, setDistance] = useState(5.24)
  const acc = useRef(0)
  const elapsed = useRef(0)

  useFrame((dt) => {
    elapsed.current += dt
    acc.current += dt
    const tickEvery = 1
    if (acc.current >= tickEvery) {
      acc.current -= tickEvery
      setSeconds(26 * 60 + 42 + Math.floor(elapsed.current / tickEvery))
      const step = Math.floor(elapsed.current / 3.1)
      const d = Math.round((5.24 + step * 0.01) * 100) / 100
      setDistance(d)
    }
  })

  const clipId = `${uid}-mapclip`
  const leaves = useMemo(() => ROUTE_D, [])

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x={TILE.x} y={TILE.y} width={TILE.w} height={TILE.h} rx={TILE.r} />
        </clipPath>
        <linearGradient id={`${uid}-mapbg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#142b42" />
          <stop offset="1" stopColor="#0b1c2e" />
        </linearGradient>
        <radialGradient id={`${uid}-mapvig`} cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </radialGradient>
      </defs>

      {/* left stats */}
      <text x={2} y={92} fill="#f4f4f5">
        <tspan fontSize={47} fontWeight={650} letterSpacing={-1.8} className="num">
          {distance.toFixed(2)}
        </tspan>
        <tspan dx={9} fontSize={26} fontWeight={550} fill="#4fc3f7">
          km
        </tspan>
      </text>
      <text x={2} y={148} fontSize={47} fontWeight={500} letterSpacing={0.4} fill="#f1f1f3" className="num">
        {formatMSS(seconds)}
      </text>
      <text x={2} y={203} fontSize={30} fontWeight={600} letterSpacing={-0.2} fill="#4fc3f7">
        5&apos;06&quot; /km
      </text>

      {/* map tile */}
      <g clipPath={`url(#${clipId})`}>
        <g transform={`translate(${TILE.x} ${TILE.y})`}>
          <rect x={0} y={0} width={TILE.w} height={TILE.h} fill={`url(#${uid}-mapbg)`} />

          {/* rotated street grid */}
          <g transform="rotate(-13 117 98)">
            {BLOCKS.map((b, i) => (
              <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill={b.fill} />
            ))}
            <g stroke="rgba(190,210,230,0.11)" strokeWidth={1.1}>
              {Array.from({ length: 15 }, (_, i) => (
                <line key={`v${i}`} x1={-200 + i * 39 + 34.5} y1={-200} x2={-200 + i * 39 + 34.5} y2={360} />
              ))}
              {Array.from({ length: 14 }, (_, i) => (
                <line key={`h${i}`} x1={-240} y1={-160 + i * 31 + 26.5} x2={360} y2={-160 + i * 31 + 26.5} />
              ))}
            </g>
            <g stroke="rgba(205,220,235,0.2)" strokeWidth={1.8}>
              <line x1={34.5} y1={-200} x2={34.5} y2={360} />
              <line x1={151.5} y1={-200} x2={151.5} y2={360} />
              <line x1={-240} y1={26.5} x2={360} y2={26.5} />
              <line x1={-240} y1={150.5} x2={360} y2={150.5} />
            </g>
          </g>

          {/* river */}
          <path d={RIVER} fill="none" stroke="#1f477f" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
          <path d={RIVER} fill="none" stroke="#29599d" strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />
          <path d={RIVER} fill="none" stroke="rgba(120,175,235,0.22)" strokeWidth={4} strokeLinecap="round" />

          {/* route */}
          <path
            d={leaves}
            fill="none"
            stroke="#55dbf7"
            strokeWidth={4.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="map-route"
          />
          <path
            d={leaves}
            fill="none"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth={4.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="map-trace"
          />

          {/* start & live position */}
          <circle cx={ROUTE_POINTS[0][0]} cy={ROUTE_POINTS[0][1]} r={6.4} fill="#ff4b5c" stroke="#2a0d12" strokeWidth={2.4} />
          <g transform={`translate(${ROUTE_POINTS[ROUTE_POINTS.length - 1][0]} ${ROUTE_POINTS[ROUTE_POINTS.length - 1][1]})`}>
            <circle r={12} fill="rgba(92,235,150,0.2)" className="map-halo" />
            <circle r={6.4} fill="#5ce890" stroke="#08140f" strokeWidth={2.8} />
          </g>

          <rect x={0} y={0} width={TILE.w} height={TILE.h} fill={`url(#${uid}-mapvig)`} />
        </g>
      </g>
      <rect
        x={TILE.x + 0.75}
        y={TILE.y + 0.75}
        width={TILE.w - 1.5}
        height={TILE.h - 1.5}
        rx={TILE.r}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={1.5}
      />
    </svg>
  )
}
