import { useUid, type WidgetProps } from './types'

const SPAN_X = 4
const SPAN_W = 432
const GAP = 3.2

const LEVELS = [
  { y: 99, h: 18, fill: '#5fb4f8' }, // light / REM
  { y: 119, h: 18, fill: '#9478fa' }, // mid
  { y: 139, h: 18, fill: '#7049db' }, // deep
] as const

const SEQ: Array<{ level: 0 | 1 | 2; w: number }> = [
  { level: 1, w: 1.05 },
  { level: 2, w: 1.1 },
  { level: 1, w: 1.0 },
  { level: 0, w: 0.75 },
  { level: 1, w: 0.95 },
  { level: 2, w: 1.15 },
  { level: 1, w: 0.85 },
  { level: 0, w: 1.55 },
  { level: 1, w: 1.0 },
  { level: 2, w: 1.15 },
  { level: 1, w: 0.9 },
  { level: 0, w: 0.95 },
  { level: 1, w: 0.95 },
  { level: 0, w: 0.55 },
  { level: 1, w: 0.85 },
  { level: 0, w: 1.3 },
]

const TOTAL_W = SEQ.reduce((s, it) => s + it.w, 0)

interface Block {
  x: number
  w: number
  level: 0 | 1 | 2
}

const BLOCKS: Block[] = (() => {
  let cursor = SPAN_X
  return SEQ.map((seg) => {
    const w = (seg.w / TOTAL_W) * SPAN_W - GAP
    const b = { x: cursor, w, level: seg.level }
    cursor += w + GAP
    return b
  })
})()

const SPIKES = [
  { frac: 0.497, h: 54 },
  { frac: 0.808, h: 50 },
]

export function Sleep({ mode }: WidgetProps) {
  const uid = useUid()
  void mode

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-spike`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5b72" />
          <stop offset="0.55" stopColor="#f0506c" />
          <stop offset="1" stopColor="#a45ad6" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      {/* header */}
      <g fill="none" stroke="#9782f7" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 31 V55" />
        <path d="M4 48 H42 V55" />
        <path d="M4 44 H20" />
        <circle cx={12.5} cy={37.5} r={4.2} />
        <path d="M19 45.5 C19 41.5 22 40 26 40 H35 C39 40 41.5 42.5 41.5 46.5 V48" />
      </g>
      <text x={51} y={58} fill="#f4f4f5">
        <tspan fontSize={46} fontWeight={700} letterSpacing={-1.4} className="num">
          7
        </tspan>
        <tspan dx={5} fontSize={24} fontWeight={500} fill="#cfd2d6">
          h
        </tspan>
        <tspan dx={8} fontSize={46} fontWeight={700} letterSpacing={-1.4} className="num">
          42
        </tspan>
        <tspan dx={5} fontSize={24} fontWeight={500} fill="#cfd2d6">
          m
        </tspan>
      </text>
      <text x={438} y={56} textAnchor="end" fontSize={30} fontWeight={600} letterSpacing={-0.4} fill="#9782f7">
        Sleep
      </text>

      {/* guide lines */}
      <g stroke="rgba(255,255,255,0.1)" strokeWidth={1.2}>
        <line x1={4} y1={97} x2={436} y2={97} />
        <line x1={4} y1={126} x2={436} y2={126} />
        <line x1={4} y1={157} x2={436} y2={157} />
      </g>

      <g className="sleep-chart">
        {/* step connectors */}
        {BLOCKS.slice(0, -1).map((b, i) => {
          const next = BLOCKS[i + 1]
          const boundary = b.x + b.w + GAP / 2
          const top = Math.min(LEVELS[b.level].y, LEVELS[next.level].y) + 9
          const bottom = Math.max(LEVELS[b.level].y, LEVELS[next.level].y) + 9
          const lowerLevel = b.level > next.level ? b.level : next.level
          return (
            <rect
              key={i}
              x={boundary - 5}
              y={top}
              width={10}
              opacity={0.65}
              height={bottom - top}
              rx={3.6}
              fill={LEVELS[lowerLevel].fill}
            />
          )
        })}

        {/* sleep stage pills */}
        {BLOCKS.map((b, i) => {
          const lv = LEVELS[b.level]
          return (
            <rect
              key={i}
              x={b.x}
              y={lv.y}
              width={b.w}
              height={lv.h}
              rx={lv.h / 2}
              fill={lv.fill}
              className="sleep-pill"
              style={{ animationDelay: `${-i * 0.37}s` }}
            />
          )
        })}

        {/* brief awakenings */}
        {SPIKES.map((s, i) => {
          const cx = SPAN_X + s.frac * SPAN_W
          return (
            <g key={i} className="sleep-spike" style={{ animationDelay: `${i * 0.9}s` }}>
              <rect x={cx - 6.5} y={92} width={13} height={s.h + 8} rx={6.5} fill="rgba(255,91,114,0.22)" />
              <rect x={cx - 2.6} y={92} width={5.2} height={s.h} rx={2.6} fill={`url(#${uid}-spike)`} />
            </g>
          )
        })}
      </g>

      {/* labels */}
      <g fontSize={28} fontWeight={500} fill="#cfd2d6">
        <text x={2} y={203}>
          23:16
        </text>
        <text x={220} y={203} textAnchor="middle">
          03:00
        </text>
        <text x={438} y={203} textAnchor="end">
          07:12
        </text>
      </g>
    </svg>
  )
}
