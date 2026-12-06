import { useId, useMemo, useState } from 'react'
import type { EChartsOption } from 'echarts'
import { EChart } from '../../charts'
import { Card, CardHeader, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { useLocale } from '../../locale'
import { activity, distribution, copy } from './quiz-statistics'

type ChartKind = 'activity' | 'accuracy' | 'distribution'
const studied = [
  { key: 'learning', value: distribution.learning + distribution.relearning },
  { key: 'inReview', value: distribution.review },
] as const

function ChartCard({ kind, days }: { kind: ChartKind; days: number }) {
  const locale = useLocale()
  const text = copy[locale]
  const heading = useId()
  const rows = useMemo(() => activity.slice(-days).map(([fresh, reviews, accuracy], i) => ({
    date: '11/' + (activity.length - days + i + 1), fresh, reviews, accuracy,
  })), [days])
  const option = useMemo<EChartsOption>(() => {
    if (kind === 'distribution') return {
      legend: { bottom: 0, selectedMode: false },
      tooltip: { trigger: 'item' },
      series: [{ type: 'pie', radius: ['45%', '70%'], center: ['50%', '44%'], label: { show: false },
        data: studied.map(item => ({ name: text[item.key], value: item.value })) }],
    }
    const isVolume = kind === 'activity'
    return {
      legend: { show: isVolume, bottom: 0, selectedMode: false },
      tooltip: { trigger: 'axis' },
      grid: { top: 16, right: 14, bottom: isVolume ? 54 : 32, left: 48 },
      xAxis: { type: 'category', boundaryGap: isVolume, data: rows.map(row => row.date), axisLabel: { hideOverlap: true } },
      yAxis: { type: 'value', max: isVolume ? undefined : 100, axisLabel: { formatter: isVolume ? '{value}' : '{value}%' } },
      series: isVolume ? [
        { type: 'bar', stack: 'cards', name: text.new, barMaxWidth: 14, data: rows.map(row => row.fresh) },
        { type: 'bar', stack: 'cards', name: text.review, barMaxWidth: 14, itemStyle: { borderRadius: [2, 2, 0, 0] }, data: rows.map(row => row.reviews) },
      ] : [{ type: 'line', name: text.accuracy, showSymbol: days === 7, symbolSize: 6, data: rows.map(row => row.accuracy), tooltip: { valueFormatter: value => value + '%' } }],
    }
  }, [kind, rows, text, days])

  const headers = kind === 'distribution' ? [text.distribution, text.count] : [text.date, ...(kind === 'activity' ? [text.new, text.review] : [text.accuracy])]
  const records = kind === 'distribution' ? studied.map(item => [text[item.key], item.value])
    : rows.map(row => kind === 'activity' ? [row.date, row.fresh, row.reviews] : [row.date, row.accuracy + '%'])
  return <Card className="min-w-0 gap-3">
    <CardHeader><h2 id={heading} className="font-semibold">{text[kind]}</h2></CardHeader>
    <CardContent className="grid gap-3">
      <figure aria-labelledby={heading} className="relative">
        <EChart label={text[kind]} option={option} data-testid={'chart-' + kind + '-plot'} className="h-56" />
        {kind === 'distribution' && <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[44%] grid -translate-y-1/2 justify-items-center">
          <strong className="text-2xl tabular-nums">{studied[0].value + studied[1].value}</strong><span className="text-xs text-muted-foreground">{text.total}</span>
        </div>}
      </figure>
      {kind === 'distribution' && <p className="text-xs text-muted-foreground">{text.pending} · {distribution.pending}</p>}
      <details>
        <summary className="w-fit cursor-pointer rounded-md border px-3 py-1.5 text-sm" data-testid={'chart-' + kind + '-table'}>{text.data}</summary>
        <table aria-labelledby={heading} className="mt-2 w-full text-start text-sm tabular-nums">
          <thead><tr>{headers.map(label => <th key={label} scope="col" className="border-b px-2 py-1 text-start">{label}</th>)}</tr></thead>
          <tbody>{records.map(row => <tr key={row[0]}>{row.map((value, i) => <td key={i} className="border-b px-2 py-1">{value}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </CardContent>
  </Card>
}
export function QuizStatistics() {
  const text = copy[useLocale()]
  const [days, setDays] = useState<7 | 30>(30)
  return <main className="mx-auto grid max-w-6xl gap-5 p-2 sm:p-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="mb-1 text-sm text-muted-foreground">{text.sample}</p><h1 className="text-3xl font-bold tracking-tight">{text.title}</h1></div>
      <div role="group" aria-label={text.period} className="flex gap-1">
        {([7, 30] as const).map((value, i) => <Button size="sm" variant={days === value ? 'default' : 'outline'} aria-pressed={days === value}
          data-testid={'chart-period-select-' + value} key={value} onClick={() => setDays(value)}>{text.days[i]}</Button>)}
      </div>
    </header>
    <ChartCard kind="activity" days={days}/>
    <div className="grid gap-5 md:grid-cols-2"><ChartCard kind="accuracy" days={days}/><ChartCard kind="distribution" days={30}/></div>
  </main>
}
