import type { ReactNode } from 'react'
import type { WidgetId, WidgetMode } from './types'
import { Contributions } from './Contributions'
import { Water } from './Water'
import { Gauge } from './Gauge'
import { PrFlow } from './PrFlow'
import { Build } from './Build'
import { Latency } from './Latency'
import { HeartRate } from './HeartRate'
import { Flight } from './Flight'
import { Elevation } from './Elevation'
import { Run } from './Run'
import { Weather } from './Weather'
import { Sleep } from './Sleep'

export type { WidgetId, WidgetMode } from './types'

export interface WidgetMeta {
  id: WidgetId
  zh: string
  en: string
  tag: string
}

export const HERO_LIST: WidgetId[] = [
  'contributions',
  'water',
  'cpu',
  'ram',
  'pr',
  'build',
  'latency',
  'heart',
  'flight',
  'elevation',
  'run',
  'weather',
  'sleep',
]

export const META: Record<WidgetId, WidgetMeta> = {
  contributions: { id: 'contributions', zh: '贡献热力图', en: 'Contributions', tag: '数据可视化' },
  water: { id: 'water', zh: '饮水追踪', en: 'Water intake', tag: '健康习惯' },
  cpu: { id: 'cpu', zh: 'CPU 负载', en: 'CPU usage', tag: '系统监控' },
  ram: { id: 'ram', zh: '内存占用', en: 'Memory usage', tag: '系统监控' },
  pr: { id: 'pr', zh: 'PR 评审流', en: 'Pull request flow', tag: '开发协作' },
  build: { id: 'build', zh: '构建状态', en: 'Build status', tag: '持续集成' },
  latency: { id: 'latency', zh: '接口延迟', en: 'API p95 latency', tag: '可观测性' },
  heart: { id: 'heart', zh: '实时心率', en: 'Heart rate', tag: '运动健康' },
  flight: { id: 'flight', zh: '航班轨迹', en: 'Flight path', tag: '出行' },
  elevation: { id: 'elevation', zh: '海拔剖面', en: 'Elevation', tag: '户外运动' },
  run: { id: 'run', zh: '跑步路线', en: 'Run & route', tag: '户外运动' },
  weather: { id: 'weather', zh: '天气温度', en: 'Weather', tag: '环境感知' },
  sleep: { id: 'sleep', zh: '睡眠分期', en: 'Sleep stages', tag: '健康习惯' },
}

export function renderWidget(id: WidgetId, mode: WidgetMode): ReactNode {
  switch (id) {
    case 'contributions':
      return <Contributions mode={mode} />
    case 'water':
      return <Water mode={mode} />
    case 'cpu':
      return <Gauge kind="cpu" mode={mode} />
    case 'ram':
      return <Gauge kind="ram" mode={mode} />
    case 'pr':
      return <PrFlow mode={mode} />
    case 'build':
      return <Build mode={mode} />
    case 'latency':
      return <Latency mode={mode} />
    case 'heart':
      return <HeartRate mode={mode} />
    case 'flight':
      return <Flight mode={mode} />
    case 'elevation':
      return <Elevation mode={mode} />
    case 'run':
      return <Run mode={mode} />
    case 'weather':
      return <Weather mode={mode} />
    case 'sleep':
      return <Sleep mode={mode} />
  }
}

export interface GridCard {
  key: string
  /** Widget rendered in the card art. */
  art: (mode: WidgetMode) => ReactNode
  /** Which widget opens for a click; optional split target by click side. */
  target: WidgetId
  targetRight?: WidgetId
  label: string
}

export const GRID_CARDS: GridCard[] = [
  {
    key: 'contributions',
    art: (m) => <Contributions mode={m} />,
    target: 'contributions',
    label: '贡献热力图',
  },
  {
    key: 'build',
    art: (m) => <Build mode={m} />,
    target: 'build',
    label: '构建状态',
  },
  {
    key: 'latency',
    art: (m) => <Latency mode={m} />,
    target: 'latency',
    label: '接口延迟',
  },
  {
    key: 'water',
    art: (m) => <Water mode={m} />,
    target: 'water',
    label: '饮水追踪',
  },
  {
    key: 'gauges',
    art: (m) => <Gauge kind="cpu" mode={m} />,
    target: 'cpu',
    targetRight: 'ram',
    label: 'CPU 与内存',
  },
  {
    key: 'pr',
    art: (m) => <PrFlow mode={m} />,
    target: 'pr',
    label: 'PR 评审流',
  },
  {
    key: 'heart',
    art: (m) => <HeartRate mode={m} />,
    target: 'heart',
    label: '实时心率',
  },
  {
    key: 'flight',
    art: (m) => <Flight mode={m} />,
    target: 'flight',
    label: '航班轨迹',
  },
  {
    key: 'elevation',
    art: (m) => <Elevation mode={m} />,
    target: 'elevation',
    label: '海拔剖面',
  },
  {
    key: 'run',
    art: (m) => <Run mode={m} />,
    target: 'run',
    label: '跑步路线',
  },
  {
    key: 'weather',
    art: (m) => <Weather mode={m} />,
    target: 'weather',
    label: '天气温度',
  },
  {
    key: 'sleep',
    art: (m) => <Sleep mode={m} />,
    target: 'sleep',
    label: '睡眠分期',
  },
]

export const HERO_LOOP: Record<WidgetId, number> = {
  contributions: 3.0,
  water: 3.2,
  cpu: 4.2,
  ram: 4.2,
  pr: 3.6,
  build: 4.0,
  latency: 4.2,
  heart: 4.2,
  flight: 4.2,
  elevation: 4.2,
  run: 4.2,
  weather: 4.2,
  sleep: 4.2,
}
