import { useEffect, useRef } from 'react'

type Sub = (dt: number, now: number) => void

const subs = new Set<Sub>()
let raf = 0
let last = 0
let paused = false

function loop(ts: number) {
  raf = requestAnimationFrame(loop)
  const now = ts / 1000
  let dt = last ? now - last : 0
  last = now
  if (paused) return
  if (dt > 0.5) dt = 0
  for (const fn of [...subs]) fn(dt, now)
}

function start() {
  if (raf) return
  last = 0
  raf = requestAnimationFrame(loop)
}

function stop() {
  if (!raf) return
  cancelAnimationFrame(raf)
  raf = 0
}

export function setClockPaused(value: boolean) {
  paused = value
  last = 0
}

export function subscribeClock(fn: Sub) {
  subs.add(fn)
  start()
  return () => {
    subs.delete(fn)
    if (subs.size === 0) stop()
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    last = 0
  })
}

/** Subscribe a callback to the shared animation clock. Pauses with the app and when the tab is hidden. */
export function useFrame(fn: Sub, active = true) {
  const ref = useRef(fn)
  useEffect(() => {
    ref.current = fn
  })
  useEffect(() => {
    if (!active) return
    if (paused) ref.current(0, performance.now() / 1000)
    return subscribeClock((dt, now) => ref.current(dt, now))
  }, [active])
}
