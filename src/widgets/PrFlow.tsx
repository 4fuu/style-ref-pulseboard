import { useEffect, useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { clamp, easeInOutCubic, easeOutCubic } from '../lib/util'
import { useUid, type WidgetProps } from './types'

const HERO_LOOP = 3.6

const CURVE = 'M 54.5 180.6 C 74 180.6, 86 123.5, 126 123.5 L 300 123.5 C 340 123.5, 345 180.6, 362 180.6'
const AREA = `${CURVE} Z`

const PLATEAU = [
  { x: 142, y: 123.5 },
  { x: 215.5, y: 123.5 },
  { x: 288, y: 123.5 },
]
const BASE_NODES = [
  { x: 54.5, y: 180.6 },
  { x: 190, y: 180.6 },
  { x: 362, y: 180.6 },
]

interface Geometry {
  L: number
  plateau: number[]
  end: number
}

function measureCurve(path: SVGPathElement): Geometry {
  const L = path.getTotalLength()
  const N = 260
  const findFrac = (targetX: number) => {
    let best = 0
    let bestD = Infinity
    for (let i = 0; i <= N; i++) {
      const p = path.getPointAtLength((L * i) / N)
      const d = Math.abs(p.x - targetX)
      if (d < bestD) {
        bestD = d
        best = i / N
      }
    }
    return best
  }
  return {
    L,
    plateau: PLATEAU.map((n) => findFrac(n.x)),
    end: 0.985,
  }
}

export function PrFlow({ mode }: WidgetProps) {
  const uid = useUid()
  const hero = mode === 'hero'

  const curveRef = useRef<SVGPathElement>(null)
  const geomRef = useRef<Geometry | null>(null)
  const elapsed = useRef(0)
  const tipRef = useRef<SVGGElement>(null)
  const tipPosRef = useRef<SVGGElement>(null)
  const clipRectRef = useRef<SVGRectElement>(null)
  const lastX = useRef(0)

  const [stage, setStage] = useState(hero ? 0 : 3)
  const [done, setDone] = useState(!hero)
  const [plus, setPlus] = useState(hero ? 42 : 184)
  const [minus, setMinus] = useState(hero ? -5 : -32)
  const shown = useRef({ stage: hero ? 0 : 3, done: !hero, plus: hero ? 42 : 184, minus: hero ? -5 : -32 })

  useEffect(() => {
    if (!hero) return
    const path = curveRef.current
    if (!path) return
    const g = measureCurve(path)
    geomRef.current = g
    path.style.strokeDasharray = `${g.L}`
    path.style.strokeDashoffset = `${g.L}`
  }, [hero])

  useFrame((dt) => {
    if (!hero) return
    elapsed.current += dt
    const x = elapsed.current % HERO_LOOP
    if (x < lastX.current) {
      // loop wrapped: reset scripted values
      shown.current = { ...shown.current, stage: 0, done: false, plus: 42, minus: -5 }
      setStage(0)
      setDone(false)
      setPlus(42)
      setMinus(-5)
    }
    lastX.current = x

    const path = curveRef.current
    if (!path) return
    if (!geomRef.current) {
      const measured = measureCurve(path)
      geomRef.current = measured
      path.style.strokeDasharray = `${measured.L}`
    }
    const g = geomRef.current

    const p = easeInOutCubic(clamp((x - 0.06) / 1.22))
    const tipLen = g.L * p
    const tip = path.getPointAtLength(tipLen)
    path.style.strokeDashoffset = `${g.L * (1 - p)}`

    if (clipRectRef.current) {
      clipRectRef.current.setAttribute('width', String(Math.max(0, tip.x + 2)))
    }

    const showTip = p > 0.002 && p < 0.996
    if (tipRef.current) tipRef.current.style.opacity = showTip ? '1' : '0'
    if (tipPosRef.current) {
      tipPosRef.current.setAttribute('transform', `translate(${tip.x.toFixed(2)} ${tip.y.toFixed(2)})`)
    }

    let nextStage = 0
    for (const th of g.plateau) if (p >= th) nextStage++
    const nextDone = p >= g.end

    const c = easeOutCubic(clamp((x - 0.06) / 1.1))
    const nextPlus = 42 + Math.round(142 * c)
    const nextMinus = -(5 + Math.round(27 * c))

    const s = shown.current
    if (nextStage !== s.stage) {
      s.stage = nextStage
      setStage(nextStage)
    }
    if (nextDone !== s.done) {
      s.done = nextDone
      setDone(nextDone)
    }
    if (nextPlus !== s.plus) {
      s.plus = nextPlus
      setPlus(nextPlus)
    }
    if (nextMinus !== s.minus) {
      s.minus = nextMinus
      setMinus(nextMinus)
    }
  }, hero)

  // Static (card) state: draw the full curve without dash offset.
  useEffect(() => {
    if (hero) return
    const path = curveRef.current
    if (!path) return
    path.style.strokeDashoffset = '0'
  }, [hero])

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-base`} gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="438" y2="0">
          <stop offset="0" stopColor="#f4f4f6" stopOpacity="0" />
          <stop offset="0.16" stopColor="#f4f4f6" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#f4f4f6" stopOpacity="1" />
          <stop offset="0.84" stopColor="#f4f4f6" stopOpacity="0.85" />
          <stop offset="1" stopColor="#f4f4f6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9d7cf7" stopOpacity="0.16" />
          <stop offset="1" stopColor="#9d7cf7" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-area-clip`}>
          <rect ref={clipRectRef} x={0} y={0} width={hero ? 0 : 440} height={232} />
        </clipPath>
      </defs>

      {/* header */}
      <g fill="none" stroke="#9d7cf7" strokeWidth={3.7} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={13} cy={46.5} r={4.9} fill="#070708" />
        <circle cx={13} cy={74.5} r={4.9} fill="#070708" />
        <line x1={13} y1={51.4} x2={13} y2={69.6} />
        <circle cx={35} cy={74.5} r={4.9} fill="#070708" />
        <path d="M 35 69.6 L 35 59 C 35 52.8 31.2 49.6 25.8 49.6 L 23.4 49.6" />
        <path d="M 27.2 43.6 L 20.8 49.6 L 27.2 55.6" />
      </g>
      <text x={68.4} y={79.8} fontSize={46.5} fontWeight={700} letterSpacing={-2.6} fill="#f4f4f5" className="num">
        #248
      </text>
      <text x={347} y={78.5} textAnchor="end" fontSize={32.5} fontWeight={600} letterSpacing={-1.4} fill="#2fe58a" className="num">
        +{plus}
      </text>
      <text x={432} y={78.5} textAnchor="end" fontSize={32.5} fontWeight={600} letterSpacing={-1.4} fill="#ff4d67" className="num">
        −{Math.abs(minus)}
      </text>

      {/* baseline + raised plateau area */}
      <line x1={8} y1={180.6} x2={438} y2={180.6} stroke={`url(#${uid}-base)`} strokeWidth={4} strokeLinecap="round" />
      <path d={AREA} fill={`url(#${uid}-area)`} clipPath={`url(#${uid}-area-clip)`} />

      {/* curve */}
      <path
        ref={curveRef}
        d={CURVE}
        fill="none"
        stroke="#9d7cf7"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pr-curve"
        style={hero ? { strokeDasharray: 1000, strokeDashoffset: 1000 } : undefined}
      />

      {/* raised nodes */}
      {PLATEAU.map((n, i) => (
        <g key={i} transform={`translate(${n.x} ${n.y})`}>
          <g className={i < stage ? 'pr-node is-on' : 'pr-node'}>
            <circle r={10} fill="#0d0d11" stroke="#b592ff" strokeWidth={4} />
          </g>
        </g>
      ))}

      {/* base nodes */}
      <g transform={`translate(${BASE_NODES[0].x} ${BASE_NODES[0].y})`}>
        <circle r={8} fill="#0a0a0c" stroke="#f2f2f4" strokeWidth={3.1} />
      </g>
      <g transform={`translate(${BASE_NODES[1].x} ${BASE_NODES[1].y})`}>
        <circle r={8} fill="#0a0a0c" stroke="#f2f2f4" strokeWidth={3.1} />
      </g>

      {/* final node: white ring before arrival, purple check badge after */}
      <g transform={`translate(${BASE_NODES[2].x} ${BASE_NODES[2].y})`}>
        <g className={done ? 'pr-endring is-hidden' : 'pr-endring'}>
          <circle r={8} fill="#0a0a0c" stroke="#f2f2f4" strokeWidth={3.1} />
        </g>
        <g className={done ? 'pr-badge is-on' : 'pr-badge'}>
          <circle r={10.8} fill="#9d7cf7" />
          <path
            d="M -4.4 0.1 L -1.2 3.3 L 4.8 -3.4"
            fill="none"
            stroke="#0b0b10"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* glowing tip while drawing */}
      <g ref={tipRef} style={{ opacity: 0 }}>
        <g ref={tipPosRef}>
          <circle r={13} fill="#9955ff" opacity=".65" filter="blur(10px)" />
          <circle r={4.2} fill="#f7f3ff" className="pr-tip" />
        </g>
      </g>
    </svg>
  )
}
