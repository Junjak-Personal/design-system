import type { Meta, StoryObj } from '@storybook/react-vite'
import { AtlasGallery } from './atlas-gallery'

const meta = { title: 'UI/Data/Chart Atlas', component: AtlasGallery,
  parameters: { controls: { disable: true } }, render: args => <AtlasGallery key={args.initial} {...args} />,
} satisfies Meta<typeof AtlasGallery>
export default meta
type Story = StoryObj<typeof meta>

export const BarChart: Story = { name: '막대 그래프', args: { initial: 'bar-chart' } }
export const ColumnChart: Story = { name: '세로 막대 그래프', args: { initial: 'column-chart' } }
export const StackedBarChart: Story = { name: '누적 막대 그래프', args: { initial: 'stacked-bar-chart' } }
export const LineChart: Story = { name: '선 그래프', args: { initial: 'line-chart' } }
export const AreaChart: Story = { name: '영역 그래프', args: { initial: 'area-chart' } }
export const Sparkline: Story = { name: '스파크라인', args: { initial: 'sparkline' } }
export const SlopeChart: Story = { name: '기울기 차트', args: { initial: 'slope-chart' } }
export const WaterfallChart: Story = { name: '폭포 차트', args: { initial: 'waterfall-chart' } }
export const BulletChart: Story = { name: '불릿 차트', args: { initial: 'bullet-chart' } }
export const GanttChart: Story = { name: '간트 차트', args: { initial: 'gantt-chart' } }
export const PieChart: Story = { name: '파이 차트', args: { initial: 'pie-chart' } }
export const DonutChart: Story = { name: '도넛 차트', args: { initial: 'donut-chart' } }
export const PolarAreaChart: Story = { name: '극좌표 차트', args: { initial: 'polar-area-chart' } }
export const Treemap: Story = { name: '트리맵', args: { initial: 'treemap' } }
export const RadarChart: Story = { name: '방사형 차트', args: { initial: 'radar-chart' } }
export const ScatterPlot: Story = { name: '산점도', args: { initial: 'scatter-plot' } }
export const BubbleChart: Story = { name: '버블 차트', args: { initial: 'bubble-chart' } }
export const BoxPlot: Story = { name: '상자 그림', args: { initial: 'box-plot' } }
export const Histogram: Story = { name: '히스토그램', args: { initial: 'histogram' } }
export const Gauge: Story = { name: '게이지', args: { initial: 'gauge' } }
export const ChoroplethMap: Story = { name: '단계 구분도', args: { initial: 'choropleth-map' } }
export const ChartBrushing: Story = { name: '차트 구간 선택', args: { initial: 'chart-brushing' } }
export const CalendarHeatmap: Story = { name: '달력 히트맵', args: { initial: 'calendar-heatmap' } }
export const Heatmap: Story = { name: '히트맵', args: { initial: 'heatmap' } }
export const VennDiagram: Story = { name: '벤 다이어그램', args: { initial: 'venn-diagram' } }
export const WaffleChart: Story = { name: '와플 차트', args: { initial: 'waffle-chart' } }
export const CandlestickChart: Story = { name: '캔들스틱 차트', args: { initial: 'candlestick-chart' } }
export const KpiCard: Story = { name: 'KPI 카드', args: { initial: 'kpi-card' } }
