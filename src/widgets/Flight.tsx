import { useRef } from 'react'
import { useFrame } from '../lib/clock'
import { clamp, easeInOutQuad, quadPoint, quadTangent, smoothstep } from '../lib/util'
import type { WidgetProps } from './types'

const P0: [number, number] = [12, 154]
const C: [number, number] = [216, 63]
const P1: [number, number] = [420, 153]

const PLANE =
  'M22 0 C22 -2 20 -3.2 17.5 -3.2 L8 -3.2 L-1.5 -18 L-6 -18 L1 -3.2 L-11 -3.2 L-15 -10 L-18.5 -10 L-15 -3.2 L-21 -3.2 L-21 3.2 L-15 3.2 L-18.5 10 L-15 10 L-11 3.2 L1 3.2 L-6 18 L-1.5 18 L8 3.2 L17.5 3.2 C20 3.2 22 2 22 0 Z'

function segmentPath(from: number, to: number, steps = 26) {
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const tt = from + ((to - from) * i) / steps
    const [x, y] = quadPoint(P0, C, P1, tt)
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d
}

function flightState(t: number, hero: boolean) {
  if (!hero) {
    const progress = (0.31 + t * 0.19) % 0.78
    return { u: 0.12 + progress, opacity: clamp(Math.min(progress, 0.78 - progress) / 0.06) }
  }
  const LOOP = 4.2
  const x = t % LOOP
  const u = x < 3.4 ? 0.12 + 0.72 * easeInOutQuad(clamp(x / 3.4)) : 0.84
  const opacity = smoothstep(clamp(x / 0.22)) * (1 - smoothstep(clamp((x - 3.65) / 0.45)))
  return { u, opacity }
}

export function Flight({ mode }: WidgetProps) {
  const hero = mode === 'hero'
  const solidRef = useRef<SVGPathElement>(null)
  const dashRef = useRef<SVGPathElement>(null)
  const planeRef = useRef<SVGGElement>(null)
  const phase = useRef(0)

  useFrame((dt) => {
    phase.current += dt
    const { u, opacity } = flightState(phase.current, hero)
    solidRef.current?.setAttribute('d', segmentPath(0, u, 26))
    dashRef.current?.setAttribute('d', segmentPath(u, 1, 22))
    const [x, y] = quadPoint(P0, C, P1, u)
    const angle = (quadTangent(P0, C, P1, u) * 180) / Math.PI
    if (planeRef.current) {
      planeRef.current.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(1.18)`)
      planeRef.current.style.opacity = opacity.toFixed(3)
    }
  })

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true">
      {/* header */}
      <text x={2} y={72} fontSize={48} fontWeight={700} letterSpacing={-1.4} fill="#f4f4f5">
        LIN
      </text>
      <text x={438} y={72} textAnchor="end" fontSize={48} fontWeight={700} letterSpacing={-1.4} fill="#f4f4f5">
        CDG
      </text>
      <text x={220} y={66} textAnchor="middle" fontSize={24} fontWeight={500} fill="#b7bbc1">
        1h 30m
      </text>

      {/* route */}
      <path ref={dashRef} fill="none" stroke="#70757c" strokeWidth={3} strokeLinecap="round" strokeDasharray="2.8 9.5" />
      <path ref={solidRef} fill="none" stroke="#4fc3f7" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

      {/* endpoint markers */}
      <circle cx={P0[0]} cy={P0[1]} r={5.6} fill="#4fc3f7" />
      <circle cx={P1[0]} cy={P1[1]} r={6.4} fill="#070708" stroke="#7d8289" strokeWidth={2.6} />

      {/* plane */}
      <g ref={planeRef}>
        <path d={PLANE} fill="#4fc3f7" className="flight-plane" transform="scale(1.12)" />
      </g>

      {/* times */}
      <text x={2} y={205} fontSize={31} fontWeight={500} fill="#f1f1f3" className="num">
        09:15
      </text>
      <text x={438} y={205} textAnchor="end" fontSize={31} fontWeight={500} fill="#f1f1f3" className="num">
        10:45
      </text>
    </svg>
  )
}
