import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { init, use, type ComposeOption } from 'echarts/core'
import { BarChart, LineChart, PieChart, type BarSeriesOption, type LineSeriesOption, type PieSeriesOption } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent, type GridComponentOption, type LegendComponentOption, type TooltipComponentOption } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import { Card, CardHeader, CardContent } from '../../components/ui/card'
import { Button } from '../../components/ui/button'
import { useLocale } from '../../locale'
import { activity, distribution, copy } from './quiz-statistics'

use([BarChart, LineChart, PieChart, GridComponent, LegendComponent, TooltipComponent, SVGRenderer])
type Option = ComposeOption<BarSeriesOption | LineSeriesOption | PieSeriesOption | GridComponentOption | LegendComponentOption | TooltipComponentOption>
type ChartKind = 'activity' | 'accuracy' | 'distribution'
const studied = [
  { key: 'learning', value: distribution.learning + distribution.relearning },
  { key: 'inReview', value: distribution.review },
] as const

function ChartCard({ kind, days }: { kind: ChartKind; days: number }) {
  const locale = useLocale()
  const text = copy[locale]
  const heading = useId()
  const chartHost = useRef<HTMLDivElement>(null)
  const rows = useMemo(() => activity.slice(-days).map(([fresh, reviews, accuracy], i) => ({
    date: '11/' + (activity.length - days + i + 1), fresh, reviews, accuracy,
  })), [days])
  useEffect(() => {
    const node = chartHost.current
    if (!node) return
    const chart = init(node, undefined, { renderer: 'svg' })
    function render(host: HTMLDivElement) {
      const css = getComputedStyle(host)
      const axis = { axisLabel: { color: css.color, hideOverlap: true }, axisLine: { lineStyle: { color: css.borderTopColor } }, axisTick: { show: false } }
      const option: Option = {
        animation: false,
        textStyle: { color: css.color, fontFamily: css.fontFamily },
        legend: { bottom: 0, textStyle: { color: css.color }, selectedMode: false },
        tooltip: { trigger: kind === 'distribution' ? 'item' : 'axis', confine: true, renderMode: 'richText', backgroundColor: css.backgroundColor, borderColor: css.borderTopColor, textStyle: { color: css.color } },
      }
      if (kind === 'distribution') {
        option.color = ['#007bad', '#339a83']
        option.series = [{ type: 'pie', radius: ['45%', '70%'], center: ['50%', '44%'], label: { show: false },
          data: studied.map(item => ({ name: text[item.key], value: item.value })) }]
      } else {
        option.grid = { top: 16, right: 14, bottom: kind === 'activity' ? 54 : 32, left: 48 }
        option.xAxis = { ...axis, type: 'category', data: rows.map(row => row.date), boundaryGap: kind === 'activity' }
        option.yAxis = { ...axis, type: 'value', max: kind === 'accuracy' ? 100 : undefined,
          axisLabel: { ...axis.axisLabel, formatter: kind === 'accuracy' ? '{value}%' : '{value}' },
          splitLine: { lineStyle: { color: css.borderTopColor, type: 'dashed' } } }
        if (kind === 'activity') {
          option.color = ['#2c94b0', '#386695']
          option.series = [
            { type: 'bar', stack: 'cards', name: text.new, barMaxWidth: 14, data: rows.map(row => row.fresh) },
            { type: 'bar', stack: 'cards', name: text.review, barMaxWidth: 14, itemStyle: { borderRadius: [2, 2, 0, 0] }, data: rows.map(row => row.reviews) },
          ]
        } else {
          option.color = [css.colorScheme === 'dark' ? '#8ba4bd' : '#3d5a80']
          option.legend = { show: false }
          option.series = [{ type: 'line', name: text.accuracy, showSymbol: days === 7, symbolSize: 6, data: rows.map(row => row.accuracy), tooltip: { valueFormatter: value => value + '%' } }]
        }
      }
      chart.setOption(option, { notMerge: true })
    }
    render(node)
    const theme = new MutationObserver(() => render(node))
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    const themeScope = node.closest('.ds-theme')
    if (themeScope) theme.observe(themeScope, { attributes: true, attributeFilter: ['data-appearance', 'style'] })
    const size = new ResizeObserver(() => chart.resize())
    size.observe(node)
    return () => { size.disconnect(); theme.disconnect(); chart.dispose() }
  }, [days, kind, rows, text])

  const headers = kind === 'distribution' ? [text.distribution, text.count] : [text.date, ...(kind === 'activity' ? [text.new, text.review] : [text.accuracy])]
  const records = kind === 'distribution' ? studied.map(item => [text[item.key], item.value])
    : rows.map(row => kind === 'activity' ? [row.date, row.fresh, row.reviews] : [row.date, row.accuracy + '%'])
  return <Card className="min-w-0 gap-3">
    <CardHeader><h2 id={heading} className="font-semibold">{text[kind]}</h2></CardHeader>
    <CardContent className="grid gap-3">
      <figure aria-labelledby={heading} className="relative">
        <div ref={chartHost} data-testid={'chart-' + kind + '-plot'} aria-hidden="true" className="h-56 w-full border-border bg-card text-muted-foreground" />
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
