import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { sampleGradient } from '../lib/util'
import type { WidgetProps } from './types'

const N = 23
const X0 = 8.4
const X1 = 431.6
const FLOOR = 156
const BAR_W = 13.5
const STOPS = ['#4b7cf6', '#4fa4f5', '#52d0f1', '#6ee6d0', '#95ee9a', '#c6ed74', '#f0df60', '#f6b846', '#f6923e', '#f45c3c']

const BARS = Array.from({ length: N }, (_, i) => {
  const t = i / (N - 1)
  const h = 32 + 34 * t + 1.2 * Math.sin(i * 0.7)
  return {
    x: X0 + t * (X1 - X0),
    h,
    fill: sampleGradient(STOPS, t),
  }
})

export function Weather({ mode }: WidgetProps) {
  const hero = mode === 'hero'
  const phase = useRef(0)
  const markerRef = useRef<SVGRectElement>(null)
  const [tempShown, setTempShown] = useState(23)
  const tempRef = useRef(23)

  useFrame((dt) => {
    phase.current += dt
    const T = 23 + 0.3 * Math.sin(phase.current * 0.9) + 0.11 * Math.sin(phase.current * 2.1 + 0.6) * (hero ? 1.1 : 1)
    const frac = (T - 16) / 11
    const cx = X0 + frac * (X1 - X0)
    markerRef.current?.setAttribute('transform', `translate(${(cx - 2.5).toFixed(2)} 0)`)
    const rounded = Math.round(T)
    if (rounded !== tempRef.current) {
      tempRef.current = rounded
      setTempShown(rounded)
    }
  })

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">

      {/* sun */}
      <g className="sun-rays">
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            x1={19}
            y1={49 - 13}
            x2={19}
            y2={49 - 17.5}
            stroke="#f6b93b"
            strokeWidth={2.9}
            strokeLinecap="round"
            transform={`rotate(${i * 45} 19 49)`}
          />
        ))}
      </g>
      <circle cx={19} cy={49} r={9.2} fill="#f6b93b" />

      {/* header */}
      <text x={46} y={78} fill="#f4f4f5">
        <tspan fontSize={55} fontWeight={700} letterSpacing={-2.4} className="num">
          {tempShown}°
        </tspan>
      </text>
      <text x={438} y={76} textAnchor="end" fontSize={31} fontWeight={600} letterSpacing={-0.4} fill="#f6c24c">
        Clear
      </text>

      {/* temperature scale */}
      <g>
        {BARS.map((b, i) => (
          <rect
            key={i}
            className="wx-bar"
            x={b.x - BAR_W / 2}
            y={FLOOR - b.h}
            width={BAR_W}
            height={b.h}
            rx={BAR_W / 2}
            fill={b.fill}
            style={{ animationDelay: `${-i * 0.11}s`, animationDuration: `${2.6 + (i % 4) * 0.35}s` }}
          />
        ))}
        <rect ref={markerRef} x={0} y={88} width={5} height={74} rx={2.5} fill="#f7f7f9" className="wx-marker" />
      </g>

      {/* labels */}
      <text x={2} y={202} fontSize={28} fontWeight={500} fill="#cfd2d6">
        16°
      </text>
      <text x={438} y={202} textAnchor="end" fontSize={28} fontWeight={500} fill="#cfd2d6">
        27°
      </text>
    </svg>
  )
}
