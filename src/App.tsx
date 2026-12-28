import { useCallback, useEffect, useRef, useState } from 'react'
import { setClockPaused, useFrame } from './lib/clock'
import { clamp, pad2 } from './lib/util'
import { GRID_CARDS, HERO_LIST, HERO_LOOP, META, renderWidget, type WidgetId } from './widgets'

type Mode = 'grid' | 'tour' | 'exhibit' | 'solo'
type View = { kind: 'grid' } | { kind: 'hero'; id: WidgetId }

const TOUR: Array<{ kind: 'grid' | 'widget'; id?: WidgetId; dur: number }> = [
  { kind: 'grid', dur: 1.6 },
  { kind: 'widget', id: 'contributions', dur: 1.73 },
  { kind: 'widget', id: 'water', dur: 1.8 },
  { kind: 'widget', id: 'cpu', dur: 1.27 },
  { kind: 'widget', id: 'pr', dur: 1.6 },
  { kind: 'widget', id: 'build', dur: 2 },
]
const TOUR_TOTAL = TOUR.reduce((sum, slot) => sum + slot.dur, 0)
const EXHIBIT_DUR = 4.4

function isWidgetId(value: string): value is WidgetId {
  return (HERO_LIST as string[]).includes(value)
}

function routeFromHash(hash: string): { mode: Mode; view: View } | null {
  if (hash.startsWith('#/w/')) {
    const id = hash.slice(4)
    if (isWidgetId(id)) return { mode: 'solo', view: { kind: 'hero', id } }
  }
  if (hash === '#/grid') return { mode: 'grid', view: { kind: 'grid' } }
  if (hash === '#/exhibit') return { mode: 'exhibit', view: { kind: 'hero', id: HERO_LIST[0] } }
  if (hash === '#/tour') return { mode: 'tour', view: { kind: 'grid' } }
  return null
}

function initialRoute(): { mode: Mode; view: View } {
  const hash = typeof window !== 'undefined' ? window.location.hash : ''
  const fromHash = routeFromHash(hash)
  if (fromHash) return fromHash
  const reduce =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduce) return { mode: 'grid', view: { kind: 'grid' } }
  return { mode: 'tour', view: { kind: 'grid' } }
}

export default function App() {
  const [boot] = useState(initialRoute)
  const [mode, setMode] = useState<Mode>(boot.mode)
  const [view, setView] = useState<View>(boot.view)
  const [enterKey, setEnterKey] = useState(0)
  const [tourStep, setTourStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const [chrome, setChrome] = useState(boot.mode !== 'tour')
  const [isFull, setIsFull] = useState(false)
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight })
  const narrow = size.width < size.height && view.kind === 'grid'
  const reserved = mode === 'grid' ? Math.max(0, 120 - size.height * 0.09) : 0
  const scale = narrow ? Math.min(size.width / 1000, (size.height - 120) / 1720)
    : Math.min(size.width / 1600, (size.height - reserved) / 1200)

  const tourRef = useRef({ step: 0, t: 0 })
  const exhibitRef = useRef({ idx: 0, t: 0 })
  const soloT = useRef(0)
  const progressRef = useRef<HTMLDivElement>(null)
  const idleRef = useRef<number | null>(null)

  const setProgress = useCallback((p: number) => {
    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${clamp(p).toFixed(4)})`
    }
  }, [])

  const showHero = useCallback((id: WidgetId) => {
    setView({ kind: 'hero', id })
    setEnterKey((k) => k + 1)
  }, [])

  const goGrid = useCallback(() => {
    setMode('grid')
    setView({ kind: 'grid' })
    soloT.current = 0
  }, [])

  const playTour = useCallback(() => {
    tourRef.current = { step: 0, t: 0 }
    setTourStep(0)
    setMode('tour')
    setView({ kind: 'grid' })
    setPaused(false)
    setProgress(0)
  }, [setProgress])

  const playExhibit = useCallback(
    (startIdx = 0) => {
      exhibitRef.current = { idx: startIdx, t: 0 }
      setMode('exhibit')
      setPaused(false)
      showHero(HERO_LIST[startIdx])
      setProgress(0)
    },
    [setProgress, showHero],
  )

  const openSolo = useCallback(
    (id: WidgetId) => {
      soloT.current = 0
      setMode('solo')
      setPaused(false)
      showHero(id)
      setProgress(0)
    },
    [setProgress, showHero],
  )

  const togglePause = useCallback(() => setPaused((p) => !p), [])

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void document.documentElement.requestFullscreen?.().catch(() => {})
    }
  }, [])

  const stepHero = useCallback(
    (dir: 1 | -1) => {
      if (mode === 'solo' || mode === 'exhibit') {
        const cur = view.kind === 'hero' ? view.id : HERO_LIST[0]
        const idx = HERO_LIST.indexOf(cur)
        const nextIdx = (idx + dir + HERO_LIST.length) % HERO_LIST.length
        if (mode === 'exhibit') exhibitRef.current = { idx: nextIdx, t: 0 }
        soloT.current = 0
        showHero(HERO_LIST[nextIdx])
        setProgress(0)
      } else if (mode === 'tour') {
        const r = tourRef.current
        const nextStep = clamp(r.step + dir, 0, TOUR.length - 1)
        r.step = nextStep
        r.t = 0
        setTourStep(nextStep)
        const slot = TOUR[nextStep]
        if (slot.kind === 'grid') setView({ kind: 'grid' })
        else if (slot.id) showHero(slot.id)
      }
    },
    [mode, setProgress, showHero, view],
  )

  // Global clock pause.
  useEffect(() => {
    setClockPaused(paused)
  }, [paused])

  // Stage scaling.
  useEffect(() => {
    const update = () => setSize({ width: window.innerWidth, height: window.innerHeight })
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Fullscreen state.
  useEffect(() => {
    const onFs = () => setIsFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // Auto-hiding chrome.
  const wakeChrome = useCallback(() => {
    setChrome(true)
    if (idleRef.current) window.clearTimeout(idleRef.current)
    idleRef.current = window.setTimeout(() => setChrome(false), 3200)
  }, [])

  useEffect(() => {
    if (boot.mode !== 'tour') wakeChrome()
    else setChrome(false)
    const onWake = () => wakeChrome()
    const events: Array<keyof WindowEventMap> = ['pointermove', 'pointerdown', 'wheel', 'touchstart']
    events.forEach((ev) => window.addEventListener(ev, onWake, { passive: true }))
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onWake))
      if (idleRef.current) window.clearTimeout(idleRef.current)
    }
  }, [boot.mode, wakeChrome])

  // URL hash mirror.
  useEffect(() => {
    let hash = '#/grid'
    if (mode === 'tour') hash = '#/tour'
    else if (mode === 'exhibit') hash = '#/exhibit'
    else if (mode === 'solo' && view.kind === 'hero') hash = `#/w/${view.id}`
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash)
  }, [mode, view])

  // External hash navigation (deep links, back/forward, manual edits).
  useEffect(() => {
    const onHash = () => {
      const route = routeFromHash(window.location.hash)
      if (!route) return
      tourRef.current = { step: 0, t: 0 }
      exhibitRef.current = { idx: 0, t: 0 }
      soloT.current = 0
      setTourStep(0)
      setPaused(false)
      setProgress(0)
      if (route.view.kind === 'hero') setEnterKey((k) => k + 1)
      setMode(route.mode)
      setView(route.view)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [setProgress])

  // Autoplay timeline.
  useFrame(
    (dt) => {
      if (mode === 'tour') {
        const r = tourRef.current
        const slot = TOUR[r.step]
        r.t += dt
        let before = 0
        for (let i = 0; i < r.step; i++) before += TOUR[i].dur
        setProgress((before + Math.min(r.t, slot.dur)) / TOUR_TOTAL)
        if (r.t >= slot.dur) {
          const next = r.step + 1
          if (next >= TOUR.length) {
            r.t = 0
            goGrid()
            wakeChrome()
            return
          }
          r.step = next
          r.t -= slot.dur
          setTourStep(next)
          const ns = TOUR[next]
          if (ns.kind === 'grid') setView({ kind: 'grid' })
          else if (ns.id) showHero(ns.id)
        }
      } else if (mode === 'exhibit') {
        const r = exhibitRef.current
        r.t += dt
        if (r.t >= EXHIBIT_DUR) {
          r.t = 0
          r.idx = (r.idx + 1) % HERO_LIST.length
          soloT.current = 0
          showHero(HERO_LIST[r.idx])
        }
        setProgress(Math.min(r.t, EXHIBIT_DUR) / EXHIBIT_DUR)
      } else if (mode === 'solo' && view.kind === 'hero') {
        soloT.current += dt
        const loop = HERO_LOOP[view.id]
        if (soloT.current >= loop) soloT.current = soloT.current % loop
        setProgress(soloT.current / loop)
      }
    },
    mode !== 'grid',
  )

  // Keyboard shortcuts.
  useEffect(() => {
    const moveCardFocus = (delta: number) => {
      const cards = Array.from(document.querySelectorAll<HTMLButtonElement>('.card'))
      if (!cards.length) return
      let idx = cards.indexOf(document.activeElement as HTMLButtonElement)
      if (idx === -1) idx = delta > 0 ? -1 : 0
      const next = (idx + delta + cards.length * 4) % cards.length
      cards[next]?.focus()
    }

    const onKey = (e: KeyboardEvent) => {
      wakeChrome()
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      const isButton = target?.tagName === 'BUTTON' || target?.tagName === 'A'
      const key = e.key

      if (key === ' ' || key === 'Spacebar') {
        if (isButton) return
        e.preventDefault()
        togglePause()
        return
      }
      if (key === 'Enter') {
        if (isButton) return
        if (mode === 'grid') document.querySelector<HTMLButtonElement>('.card:focus')?.click()
        return
      }
      if (key === 'Escape') {
        if (mode !== 'grid') goGrid()
        return
      }
      if (key === 'ArrowRight' || key === 'ArrowLeft') {
        e.preventDefault()
        const dir = key === 'ArrowRight' ? 1 : -1
        if (mode === 'grid') moveCardFocus(dir)
        else stepHero(dir)
        return
      }
      if (mode === 'grid' && (key === 'ArrowDown' || key === 'ArrowUp')) {
        e.preventDefault()
        const columns = window.innerWidth < window.innerHeight ? 2 : 3
        moveCardFocus(key === 'ArrowDown' ? columns : -columns)
        return
      }
      const k = key.toLowerCase()
      if (k === 't') playTour()
      else if (k === 'e') playExhibit()
      else if (k === 'g') goGrid()
      else if (k === 'f') toggleFullscreen()
      else if (k === 'p') togglePause()
      else if (k === 'r') {
        if (mode === 'tour') playTour()
        else if (mode === 'solo' && view.kind === 'hero') {
          soloT.current = 0
          setEnterKey((c) => c + 1)
        }
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goGrid, mode, playExhibit, playTour, setEnterKey, stepHero, togglePause, toggleFullscreen, view, wakeChrome])

  const heroId = view.kind === 'hero' ? view.id : null
  const heroMeta = heroId ? META[heroId] : null
  const heroIdx = heroId ? HERO_LIST.indexOf(heroId) : -1

  const dockEyebrow =
    mode === 'tour'
      ? `导览 · ${tourStep + 1} / ${TOUR.length}`
      : heroMeta
        ? `${pad2(heroIdx + 1)} / ${HERO_LIST.length} · ${heroMeta.tag}`
        : ''
  const dockTitle =
    mode === 'tour' && view.kind === 'grid' ? '实时仪表盘' : heroMeta ? `${heroMeta.zh} · ${heroMeta.en}` : ''

  return (
    <div
      className="app"
      data-mode={mode}
      data-paused={paused}
      data-chrome={chrome}
      data-view={view.kind}
    >
      <div className="viewport">
        <div className="stage" data-narrow={narrow} style={{ transform: `translate(-50%, -50%) scale(${scale})` }} data-instant={mode === 'tour'}>
          {view.kind === 'grid' ? (
            <Dashboard onOpen={openSolo} />
          ) : (
            <div className="hero" key={`${view.id}-${enterKey}`} data-widget={view.id}>
              <div className="hero-art">{renderWidget(view.id, 'hero')}</div>
            </div>
          )}
        </div>
        <div className="grain" aria-hidden="true" />
      </div>

      <header className="topbar" data-visible={chrome} onFocusCapture={wakeChrome}>
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 28 28" width="26" height="26">
              <rect x="1" y="1" width="26" height="26" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.14)" />
              <path
                d="M5 15h4l2.4-5.6 3.9 10 2.6-7 1.6 2.6H23"
                fill="none"
                stroke="#5fd0f7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-name">Pulseboard</span>
          <span className="brand-sub">组件展览面板</span>
        </div>

        <nav className="modes" aria-label="播放模式">
          <button type="button" className={mode === 'grid' ? 'is-active' : ''} onClick={goGrid} title="网格 (G)">
            网格
          </button>
          <button type="button" className={mode === 'tour' ? 'is-active' : ''} onClick={playTour} title="10 秒导览 (T)">
            导览
          </button>
          <button
            type="button"
            className={mode === 'exhibit' ? 'is-active' : ''}
            onClick={() => playExhibit()}
            title="自动展览 (E)"
          >
            展览
          </button>
        </nav>

        <div className="actions">
          {mode === 'tour' ? (
            <button type="button" className="icon-btn" onClick={playTour} title="重播导览 (R)" aria-label="重播导览">
              <IconReplay />
            </button>
          ) : null}
          <button
            type="button"
            className="icon-btn"
            onClick={togglePause}
            title={paused ? '继续 (空格)' : '暂停 (空格)'}
            aria-label={paused ? '继续' : '暂停'}
          >
            {paused ? <IconPlay /> : <IconPause />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleFullscreen}
            title={isFull ? '退出全屏 (F)' : '全屏 (F)'}
            aria-label={isFull ? '退出全屏' : '全屏'}
          >
            {isFull ? <IconCollapse /> : <IconExpand />}
          </button>
        </div>
      </header>

      <div className="hintbar" data-visible={chrome && view.kind === 'grid'}>
        <span>
          <b>点击</b>组件放大查看
          <span className="hint-rotate" />
        </span>
        <i />
        <span>
          <kbd>←</kbd>
          <kbd>→</kbd> 切换
        </span>
        <i />
        <span>
          <kbd>T</kbd> 10 秒导览
        </span>
        <i />
        <span>
          <kbd>E</kbd> 自动展览
        </span>
      </div>

      <div className="dock" data-visible={chrome && view.kind === 'hero'}>
        <button type="button" className="dock-btn" onClick={() => stepHero(-1)} title="上一个 (←)" aria-label="上一个">
          <IconChevron dir="left" />
        </button>
        <div className="dock-info">
          <span className="dock-eyebrow">{dockEyebrow}</span>
          <span className="dock-title">{dockTitle}</span>
        </div>
        <button
          type="button"
          className="dock-btn dock-btn-main"
          onClick={togglePause}
          title={paused ? '继续 (空格)' : '暂停 (空格)'}
          aria-label={paused ? '继续' : '暂停'}
        >
          {paused ? <IconPlay /> : <IconPause />}
        </button>
        <button type="button" className="dock-btn" onClick={() => stepHero(1)} title="下一个 (→)" aria-label="下一个">
          <IconChevron dir="right" />
        </button>
      </div>

      {paused ? (
        <div className="paused-badge" role="status">
          已暂停 <span>按空格继续</span>
        </div>
      ) : null}

      <div className="progress" data-visible={chrome && mode !== 'grid'}>
        <div ref={progressRef} className="progress-fill" />
      </div>
    </div>
  )
}

function Dashboard({ onOpen }: { onOpen: (id: WidgetId) => void }) {
  return (
    <div className="dashboard">
      {GRID_CARDS.map((card) => (
        <button
          key={card.key}
          type="button"
          className="card"
          aria-label={`放大查看：${card.label}`}
          onClick={(e) => {
            if (card.targetRight) {
              const r = e.currentTarget.getBoundingClientRect()
              const right = e.clientX - r.left > r.width / 2
              onOpen(right ? card.targetRight : card.target)
            } else {
              onOpen(card.target)
            }
          }}
        >
          <span className="card-art" aria-hidden="true">
            {card.art('card')}
          </span>
          <span className="card-chip" aria-hidden="true">
            <svg viewBox="0 0 12 12" width="10" height="10">
              <path d="M3.2 8.8 8.8 3.2M4.4 3.2h4.4v4.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {card.label}
          </span>
        </button>
      ))}
    </div>
  )
}

function IconPause() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <rect x="5" y="4" width="3.4" height="12" rx="1.2" fill="currentColor" />
      <rect x="11.6" y="4" width="3.4" height="12" rx="1.2" fill="currentColor" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M6.4 4.4c0-.9 1-1.5 1.8-1L15 8.9c.8.5.8 1.7 0 2.2l-6.8 5.5c-.8.5-1.8-.1-1.8-1V4.4Z" fill="currentColor" />
    </svg>
  )
}

function IconChevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" style={{ transform: dir === 'right' ? 'rotate(180deg)' : undefined }}>
      <path d="M12.2 4.6 6.8 10l5.4 5.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconReplay() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
      <path d="M4.2 10a5.8 5.8 0 1 0 1.9-4.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M4 3.6v3.6h3.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconExpand() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
      <path d="M4 8V4h4M12 4h4v4M16 12v4h-4M8 16H4v-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconCollapse() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
      <path d="M8 4v4H4M12 4v4h4M16 12h-4v4M4 12h4v4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
