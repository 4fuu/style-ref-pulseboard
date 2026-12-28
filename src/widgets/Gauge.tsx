import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { sampleGradient, smoothstep } from '../lib/util'
import { useUid, type WidgetProps } from './types'

type Kind = 'cpu' | 'ram'
const heat = ['#ff175b', '#ff394a', '#ff6750', '#ff9742', '#ffca59']
const readings = {
  hero: { cpu: [34, 55, 88, 32, 45, 63, 39], ram: [67, 59, 72, 64, 81, 70, 62] },
  card: { cpu: [34, 28, 43, 36, 31], ram: [67, 64, 69, 62, 65] },
}

function Dial({ kind, mode }: WidgetProps & { kind: Kind }) {
  const id = useUid()
  const cpu = kind === 'cpu'
  const accent = cpu ? '#ff816b' : '#56ebbb'
  const seq = readings[mode][kind]
  const [value, setValue] = useState(seq[0])
  const time = useRef(0)
  const arc = useRef<SVGCircleElement>(null)
  useFrame((dt) => {
    time.current += dt
    const step = time.current / (mode === 'hero' ? 0.34 : 0.85)
    const index = Math.floor(step)
    const from = seq[index % seq.length]
    const to = seq[(index + 1) % seq.length]
    const v = from + (to - from) * smoothstep(Math.min(1, (step - index) * 1.4))
    arc.current?.setAttribute('stroke-dasharray', `${v} 100`)
    setValue(Math.round(v))
  })
  const lit = Math.round(value * 0.6)
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-face`}>
          <stop stopColor={cpu ? '#110c0f' : '#061413'} />
          <stop offset="1" stopColor={cpu ? '#251318' : '#0c2823'} />
        </radialGradient>
        <linearGradient id={id} x2="1" y2="1">
          <stop stopColor="#33e9cc" /><stop offset="1" stopColor="#75ff9d" />
        </linearGradient>
      </defs>
      <circle r="100" fill={`url(#${id}-face)`} stroke={accent} strokeOpacity=".13" strokeWidth=".6" />
      <circle r="70" fill="#000" opacity=".18" />
      {Array.from({ length: 60 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 6})`}>
          <path d={i % 5 ? 'M0 -68v2' : 'M0 -68v4'} stroke={accent} strokeWidth=".65" opacity={i % 5 ? .34 : .72} />
          {cpu && <rect x="-2.8" y="-95" width="5.6" height="21" rx="2.8"
            fill={i < lit ? sampleGradient(heat, i / (lit - 1)) : '#45212b'} />}
        </g>
      ))}
      {!cpu && <g fill="none" strokeWidth="16" transform="rotate(-90)">
        <circle r="84" stroke="#17493e" />
        <circle ref={arc} r="84" stroke={`url(#${id})`} pathLength="100" strokeDasharray={`${seq[0]} 100`} strokeLinecap="round" />
      </g>}
      <text x="17" y="-2" textAnchor="end" fontSize="51" letterSpacing="-2" fontWeight="560" fill="#fafafa" className="num">{value}</text>
      <text x="21" y="-3" fontSize="23" fontWeight="550" fill={accent}>%</text>
      <text y="35" textAnchor="middle" fontSize="22" fill={accent}>{kind.toUpperCase()}</text>
    </g>
  )
}

export function Gauge({ kind, mode }: WidgetProps & { kind: Kind }) {
  return mode === 'hero' ? (
    <svg className="w-svg" viewBox="-138 -104 276 208" aria-hidden="true">
      <Dial kind={kind} mode={mode} />
    </svg>
  ) : (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      <g transform="translate(103 116) scale(1.04)"><Dial kind="cpu" mode={mode} /></g>
      <g transform="translate(337 116) scale(1.04)"><Dial kind="ram" mode={mode} /></g>
    </svg>
  )
}
