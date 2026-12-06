import { useMemo, useRef, useState } from 'react'
import type { EChartsType } from 'echarts'
import { EChart } from '../../charts'
import { Button } from '../../components/ui/button'
import { SelectField } from '../../components/forms'
import { StatCard } from '../../components/data/stat-card'
import { useLocale } from '../../locale'
import { buildGantt, trends } from './trends'
import { distributions } from './distributions'
import { specialized } from './specialized'
import { chartNames } from './chart-names'

export const chartExamples = { ...trends, ...distributions, ...specialized }
export type ChartPattern = keyof typeof chartExamples | 'kpi-card'

const copy = {
  ko: { pattern: '시각화 유형', table: '데이터 표', sample: '예시 데이터', atlas: 'Atlas 사용 가이드', start: '시작일', end: '종료일',
    clear: '선택 해제', days: '일', cards: '장', add: '자료 수집 하루 연장', reset: '기본 일정', metric: '이번 주 복습 카드', change: '지난주 100장 대비 20% 증가' },
  en: { pattern: 'Visualization', table: 'Data table', sample: 'Sample data', atlas: 'Atlas pattern guide', start: 'Start date', end: 'End date',
    clear: 'Clear selection', days: ' days', cards: ' cards', add: 'Extend research by one day', reset: 'Reset schedule', metric: 'Cards reviewed this week', change: 'Up 20% from 100 cards last week' },
  ja: { pattern: '可視化の種類', table: 'データ表', sample: 'サンプルデータ', atlas: 'Atlas のガイド', start: '開始日', end: '終了日',
    clear: '選択を解除', days: '日', cards: '枚', add: '資料収集を1日延長', reset: '初期の日程', metric: '今週の復習カード', change: '先週の100枚から20%増加' },
}

function readBrushSelection(event: unknown): number[] | null {
  if (!event || typeof event !== 'object' || !('batch' in event) || !Array.isArray(event.batch)) return null
  const batch = event.batch[0]
  if (!batch?.areas?.length) return null
  const indices: unknown = batch.selected?.[0]?.dataIndex
  return Array.isArray(indices) ? indices.filter((index): index is number => Number.isInteger(index)) : []
}

function ChartPreview({ pattern }: { pattern: keyof typeof chartExamples }) {
  const locale = useLocale()
  const text = copy[locale]
  const [delay, setDelay] = useState(0)
  const [selected, setSelected] = useState<number[] | null>(null)
  const chart = useRef<EChartsType | null>(null)
  const example = useMemo(() => pattern === 'gantt-chart' ? buildGantt(locale, delay) : chartExamples[pattern](locale), [locale, pattern, delay])
  const brushed = pattern === 'chart-brushing'
  const { rows, columns } = example
  const visible = selected === null ? rows : rows.filter((_, index) => selected.includes(index))
  const first = selected?.[0] ?? 0
  const last = selected?.at(-1) ?? rows.length - 1

  function brush(range: [number, number] | null) {
    chart.current?.dispatchAction({ type: 'brush', areas: range ? [{ brushType: 'lineX', xAxisIndex: 0, coordRange: range }] : [] })
  }

  return <article className="min-w-0 rounded-lg border bg-card p-4 sm:p-6">
    <h2 className="text-xl font-semibold">{example.title}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{example.description}</p>
    {pattern === 'gantt-chart' && <div className="mt-3 flex flex-wrap justify-end gap-2">
      <Button size="sm" variant="outline" disabled={!delay} data-testid="gantt-schedule-reset" onClick={() => setDelay(0)}>{text.reset}</Button>
      <Button size="sm" data-testid="gantt-schedule-extend" onClick={() => setDelay(value => value + 1)}>{text.add}</Button>
    </div>}
    <EChart label={example.title} option={example.option} data-testid="atlas-chart-plot" className={pattern === 'sparkline' ? 'h-28' : 'h-80'}
      onReady={instance => {
        chart.current = instance
        if (!brushed) return
        const update = (event: unknown) => setSelected(readBrushSelection(event))
        instance.on('brushselected', update)
        instance.dispatchAction({ type: 'takeGlobalCursor', key: 'brush', brushOption: { brushType: 'lineX', brushMode: 'single' } })
        return () => { instance.off('brushselected', update); chart.current = null }
      }} />
    {brushed && <div className="my-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <SelectField name="brush-start" label={text.start} value={first} onChange={e => { const n = Number(e.target.value); brush([n, Math.max(n, last)]) }}>
        {rows.map((row, i) => <option value={i} key={i}>{row[0]}</option>)}
      </SelectField>
      <SelectField name="brush-end" label={text.end} value={last} onChange={e => { const n = Number(e.target.value); brush([Math.min(first, n), n]) }}>
        {rows.map((row, i) => <option value={i} key={i}>{row[0]}</option>)}
      </SelectField>
      <Button variant="outline" disabled={selected === null} data-testid="brush-range-clear" onClick={() => brush(null)}>{text.clear}</Button>
      <output className="text-sm sm:col-span-full">{visible.length}{text.days} · {visible.reduce((sum, row) => sum + Number(row[1]), 0)}{text.cards}</output>
    </div>}
    <details open={brushed || undefined}>
      <summary className="w-fit cursor-pointer rounded-md border px-3 py-1.5 text-sm" data-testid="atlas-table-toggle">{text.table}</summary>
      <div className="mt-2 max-h-80 overflow-auto"><table aria-label={example.title} className="w-full text-sm tabular-nums">
        <thead><tr>{columns.map((name, i) => <th scope="col" key={i} className="border-b px-2 py-2 text-start">{name}</th>)}</tr></thead>
        <tbody>{visible.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border-b px-2 py-1.5">{cell}</td>)}</tr>)}</tbody>
      </table></div>
    </details>
  </article>
}

export function AtlasGallery({ initial = 'bar-chart' }: { initial?: ChartPattern }) {
  const locale = useLocale()
  const text = copy[locale]
  const [pattern, setPattern] = useState<ChartPattern>(initial)
  return <main className="mx-auto grid w-full max-w-4xl gap-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <SelectField name="chart-pattern" label={text.pattern} value={pattern} onChange={e => {
        const next = e.target.value
        if (Object.hasOwn(chartNames, next)) setPattern(next as ChartPattern)
      }}>{Object.entries(chartNames).map(([id, names]) => <option key={id} value={id}>{names[locale]}</option>)}</SelectField>
      <span className="text-xs text-muted-foreground">{text.sample}</span>
    </div>
    {pattern === 'kpi-card' ? <StatCard label={text.metric} value={120} description={text.change} />
      : <ChartPreview key={pattern + locale} pattern={pattern} />}
    <a className="w-fit text-sm text-accent-foreground underline underline-offset-4" href={'https://ui-pattern-atlas.pages.dev/patterns/' + pattern}
      target="_blank" rel="noreferrer" data-testid="atlas-guide-open">{text.atlas}</a>
  </main>
}
