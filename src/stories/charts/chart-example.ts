import type { EChartsOption } from 'echarts'

export interface ChartExample {
  title: string
  description: string
  option: EChartsOption
  columns: string[]
  rows: (string | number)[][]
}
