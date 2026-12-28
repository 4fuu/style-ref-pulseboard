import { useId } from 'react'

export type WidgetId =
  | 'contributions'
  | 'water'
  | 'cpu'
  | 'ram'
  | 'pr'
  | 'build'
  | 'latency'
  | 'heart'
  | 'flight'
  | 'elevation'
  | 'run'
  | 'weather'
  | 'sleep'

export type WidgetMode = 'card' | 'hero'

export interface WidgetProps {
  mode: WidgetMode
}

export function useUid() {
  return 'u' + useId().replace(/[^a-zA-Z0-9]/g, '')
}
