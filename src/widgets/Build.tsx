import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { clamp, formatMSS } from '../lib/util'
import { useUid, type WidgetProps } from './types'

type Status = 'building' | 'ready'

interface BuildState {
  p: number
  ready01: number
  timer: number
  status: Status
}

function buildState(t: number, hero: boolean): BuildState {
  if (hero) {
    const LOOP = 4.0
    const x = t % LOOP
    if (x < 1.5) {
      return { p: 0.28 + (x / 1.5) * 0.72, ready01: 0, timer: 71 + Math.floor((x / 1.5) * 2.4), status: 'building' }
    }
    return { p: 1, ready01: clamp((x - 1.5) / 0.19), timer: 73, status: 'ready' }
  }
  const LOOP = 13.0
  const x = (t + 6.6) % LOOP
  if (x < 9.8) {
    return { p: x / 9.8, ready01: 0, timer: 68 + Math.floor((x / 9.8) * 5.99), status: 'building' }
  }
  return { p: 1, ready01: clamp((x - 9.8) / 0.25), timer: 73, status: 'ready' }
}

const BAR_X = 3.5
const BAR_W = 433
const BAR_Y = 99.5
const BAR_H = 46.5
const SLANT = 9.4
const HEAD_DY = { hero: 0, card: -18 } as const
const BAR_DY = { hero: 0, card: -25 } as const
const FOOT_DY = { hero: 0, card: -28 } as const

function quad(edge: number, y: number, h: number) {
  return `${-60},${y} ${(edge + SLANT).toFixed(2)},${y} ${(edge - SLANT).toFixed(2)},${y + h} -60,${y + h}`
}

export function Build({ mode }: WidgetProps) {
  const uid = useUid()
  const hero = mode === 'hero'

  const elapsed = useRef(0)
  const fillRef = useRef<SVGPolygonElement>(null)
  const greenRef = useRef<SVGRectElement>(null)
  const shown = useRef({ p: -1, ready01: -1, timer: -1, status: '' as string })

  const initial = buildState(0, hero)
  const [status, setStatus] = useState<Status>(initial.status)
  const [timer, setTimer] = useState(initial.timer)

  useFrame((dt) => {
    elapsed.current += dt
    const st = buildState(elapsed.current, hero)
    const s = shown.current

    if (Math.abs(st.p - s.p) > 0.0005 || Math.abs(st.ready01 - s.ready01) > 0.0005) {
      s.p = st.p
      s.ready01 = st.ready01
      fillRef.current?.setAttribute('points', quad(BAR_X + st.p * BAR_W, BAR_Y, BAR_H))
      greenRef.current?.setAttribute('opacity', String(st.ready01))
    }
    if (st.timer !== s.timer) {
      s.timer = st.timer
      setTimer(st.timer)
    }
    if (st.status !== s.status) {
      s.status = st.status
      setStatus(st.status)
    }
  })

  const tile = 14.5
  const ready = status === 'ready'
  const timerText = formatMSS(timer)
  const timerColor = ready ? '#49e394' : '#f2c44f'
  const monoAdv = 33 * 0.6
  const timerStart = 436 - timerText.length * monoAdv
  const zeroSlashes = [...timerText]
    .map((ch, i) => (ch === '0' ? timerStart + (i + 0.5) * monoAdv : null))
    .filter((v): v is number => v !== null)
  const stripesId = `${uid}-stripes`
  const clipId = `${uid}-bar`

  // Initial polygon geometry (also re-applied on every render; the rAF loop keeps it fresh).
  const p0 = initial.p
  const fillPoints = quad(BAR_X + p0 * BAR_W, BAR_Y, BAR_H)

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} rx={13.5} />
        </clipPath>
        <linearGradient id={`${uid}-fill`} gradientUnits="userSpaceOnUse" x1={BAR_X} y1={0} x2={BAR_X + BAR_W} y2={0}>
          <stop offset="0" stopColor="#ee7f1e" />
          <stop offset="0.3" stopColor="#f19329" />
          <stop offset="0.58" stopColor="#f4b63d" />
          <stop offset="0.82" stopColor="#f6d760" />
          <stop offset="1" stopColor="#f7e78c" />
        </linearGradient>
        <linearGradient id={`${uid}-green`} gradientUnits="userSpaceOnUse" x1={BAR_X} y1={0} x2={BAR_X + BAR_W} y2={0}>
          <stop offset="0" stopColor="#17b66a" />
          <stop offset="0.45" stopColor="#25d07f" />
          <stop offset="0.8" stopColor="#48e596" />
          <stop offset="1" stopColor="#66eda9" />
        </linearGradient>
        <linearGradient id={`${uid}-track`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#404245" />
          <stop offset="1" stopColor="#323437" />
        </linearGradient>
        <pattern id={stripesId} width={tile} height={tile} patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <rect x={0} y={0} width={tile * 0.31} height={tile} fill="#101011" />
        </pattern>
      </defs>

      {/* header */}
      <g transform={`translate(0 ${HEAD_DY[mode]})`} className={ready ? 'build-head is-ready' : 'build-head'}>
        <path d="M 26.5 33 L 48 69 L 5 69 Z" fill="#f4f4f5" stroke="#f4f4f5" strokeWidth={3.4} strokeLinejoin="round" />
        <g fontSize={39.5} fontWeight={650} letterSpacing={-1.1} fill="#f4f4f5" className="build-words">
          <text x={68} y={66} className="build-word build-word-building">
            Building
          </text>
          <text x={68} y={66} className="build-word build-word-ready">
            Ready
          </text>
        </g>
        <text
          x={436}
          y={72}
          textAnchor="end"
          fontSize={33}
          fontWeight={500}
          fill={timerColor}
          className="mono build-timer"
        >
          {timerText}
        </text>
        <g stroke={timerColor} strokeWidth={2.1} strokeLinecap="round" className="build-timer">
          {zeroSlashes.map((cx, i) => (
            <line key={i} x1={cx - 3.3} y1={69.2} x2={cx + 3.3} y2={50.8} />
          ))}
        </g>
      </g>

      {/* progress bar */}
      <g transform={`translate(0 ${BAR_DY[mode]})`} clipPath={`url(#${clipId})`}>
        <rect x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} fill={`url(#${uid}-track)`} />
        <rect x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} fill={`url(#${stripesId})`} opacity={0.78} />
        <polygon ref={fillRef} points={fillPoints} fill={`url(#${uid}-fill)`} />
        <rect ref={greenRef} x={BAR_X} y={BAR_Y} width={BAR_W} height={BAR_H} opacity="0" fill={`url(#${uid}-green)`} />
        <rect
          x={BAR_X}
          y={BAR_Y}
          width={BAR_W}
          height={BAR_H}
          fill={`url(#${stripesId})`}
          opacity={0.95}
        />
      </g>

      {/* footer */}
      <g transform={`translate(0 ${FOOT_DY[mode]})`}>
        <g fill="#070708" stroke="#b3b9c2" strokeWidth={2.8} strokeLinecap="round">
          <circle cx={10} cy={170.5} r={3.8} />
          <circle cx={10} cy={192.5} r={3.8} />
          <line x1={10} y1={174.3} x2={10} y2={188.7} />
          <circle cx={26.5} cy={170.5} r={3.8} />
          <path d="M 10 183 C 17 183 26.5 180 26.5 174.3" fill="none" />
        </g>
        <text x={50} y={194} fontSize={25} fontWeight={400} fill="#a9afb8" className="mono">
          main
        </text>
        <text x={433} y={194} textAnchor="end" fontSize={25} fontWeight={400} fill="#a9afb8" className="mono">
          7e2c4fa
        </text>
      </g>
    </svg>
  )
}
