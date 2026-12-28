import { useRef, useState } from 'react'
import { useFrame } from '../lib/clock'
import { clamp } from '../lib/util'
import type { WidgetProps } from './types'

const colors = ['#212123', '#103b25', '#086a32', '#18b64b', '#30e664']
const initial = ['1020000110230000030', '0132000000000400000', '2220000010000000440', '2240000040000000002', '2341004002000200301', '0440000010000000000', '2003022000000010300']
const final = ['2032013110220000332', '0233140331002413000', '2324002010040002444', '2242204443030011331', '3341024302004240201', '0441004011022044200', '2003222300011110413']
const mark = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z'

export function Contributions({ mode }: WidgetProps) {
  const hero = mode === 'hero'
  const [count, setCount] = useState(hero ? 124 : 268)
  const elapsed = useRef(0)
  useFrame((dt) => {
    elapsed.current += dt
    const progress = clamp((elapsed.current % 3 - 0.08) / 1.24)
    setCount(124 + Math.round(144 * (1 - (1 - progress) ** 1.5)))
  }, hero)

  return (
    <svg className="w-svg" viewBox="0 0 440 232" aria-hidden="true" fill="#f4f4f5">
      <path d={mark} transform="translate(2 6) scale(2.85)" />
      <text x="68" y="49" fontSize="53.5" fontWeight="560" letterSpacing="-2" className="num">{count}</text>
      <text x="170" y="48" fontSize="29" fontWeight="470" letterSpacing="-.8">contributions</text>
      {final.map((row, r) => [...row].map((level, c) => {
        const changed = (count - 124) / 144 > (c + ((r * 3 + c) % 7) / 7) / 19
        const color = colors[Number(changed ? level : initial[r][c])]
        return <rect key={r * 19 + c} className="gh-cell" x={1 + c * 23.27} y={74 + r * 23.27}
          width="18.85" height="18.85" rx="4.5" fill={color} />
      }))}
    </svg>
  )
}
