import { getMap, registerMap, type EChartsOption } from 'echarts'
import type { Locale } from '../../locale'
import type { ChartExample } from './chart-example'

const textFor = (locale: Locale) => (ko: string, en: string, ja: string) => ({ ko, en, ja })[locale]
const shades = ['#eff5fa', '#adc8dc', '#5e90af', '#315e80']
const tooltip = { confine: true }
const heatLegend = (max: number) => ({
  min: 0, max, orient: 'horizontal' as const, left: 'center', bottom: 4, itemWidth: 9, itemHeight: 90,
  inRange: { color: shades },
})

const islandMap = 'jds-study-island-v1'
const districts = [
  { id: 'hill', label: ['언덕', 'Hill', '丘'], score: 63, ring: [[0, 4], [2, 5], [4, 5], [4, 3], [2, 2.5], [0, 3], [0, 4]] },
  { id: 'river', label: ['강변', 'River', '川辺'], score: 81, ring: [[4, 5], [7, 4], [8, 3], [7, 2], [5, 2.4], [4, 3], [4, 5]] },
  { id: 'garden', label: ['정원', 'Garden', '庭園'], score: 74, ring: [[0, 3], [2, 2.5], [4, 3], [5, 2.4], [4, 0], [2, 0.2], [0, 1.5], [0, 3]] },
  { id: 'port', label: ['항구', 'Port', '港'], score: 92, ring: [[5, 2.4], [7, 2], [8, 3], [8, 1.4], [6, 0], [4, 0], [5, 2.4]] },
]

function choropleth(locale: Locale): ChartExample {
  const t = textFor(locale)
  if (!getMap(islandMap)) registerMap(islandMap, {
    type: 'FeatureCollection',
    features: districts.map(({ id, ring }) => ({
      type: 'Feature', properties: { name: id }, geometry: { type: 'Polygon', coordinates: [ring] },
    })),
  })
  const data = districts.map(({ id, label, score }) => ({ id, name: t(label[0], label[1], label[2]), value: score }))
  const measure = t('복습 완료율', 'Review completion', '復習達成率')
  return {
    title: t('구역별 복습 완료율', 'Review completion by district', '地区別の復習達成率'),
    description: t('가상의 학습 섬을 네 구역으로 나눈 도식입니다. 수치는 구역별 복습 목표 달성 비율입니다.', 'This schematic map shows four fictional study districts. Each value is the percentage of review goals completed.', '架空の学習島を四つの地区に分けた模式図です。数値は各地区の復習目標の達成率です。'),
    columns: [t('가상 구역', 'Fictional district', '架空の地区'), measure + ' (%)'],
    rows: data.map(({ name, value }) => [name, value]),
    option: {
      tooltip: { ...tooltip, formatter: '{b}: {c}%' },
      visualMap: { ...heatLegend(100), formatter: '{value}%' },
      series: [{ type: 'map', map: islandMap, name: measure, aspectScale: 1, top: 15, bottom: 50,
        nameMap: Object.fromEntries(data.map(({ id, name }) => [id, name])), data,
        label: { show: true, fontSize: 11, color: '#152e42', backgroundColor: '#ffffffeb', padding: [1, 3], borderRadius: 2 },
        itemStyle: { borderColor: '#ffffff', borderWidth: 2 },
      }],
    },
  }
}

function brushing(locale: Locale): ChartExample {
  const t = textFor(locale)
  const counts = [12, 19, 14, 26, 32, 23, 16, 28, 34, 29, 20, 25]
  const dates = counts.map((_, index) => '11/' + (index + 1))
  const series = t('복습 카드 수', 'Cards reviewed', '復習カード数')
  return {
    title: t('기간을 골라 복습량 비교', 'Select a review period', '期間を選んで復習量を比較'),
    description: t('막대를 가로로 드래그하거나 시작일과 종료일을 고르면 해당 기간의 복습량을 볼 수 있습니다.', 'Drag across the bars or choose a start and end date to see the total for that period.', '棒を横にドラッグするか開始日と終了日を選ぶと、その期間の復習量を確認できます。'),
    columns: [t('날짜', 'Date', '日付'), series], rows: counts.map((count, index) => [dates[index], count]),
    option: {
      tooltip: { ...tooltip, trigger: 'axis' },
      toolbox: { right: 14, feature: { brush: { type: ['lineX', 'clear'], title: {
        lineX: t('구간 선택', 'Select range', '範囲選択'), clear: t('선택 해제', 'Clear selection', '選択を解除'),
      } } } },
      brush: { toolbox: ['lineX', 'clear'], xAxisIndex: 0, seriesIndex: 0, brushType: 'lineX', brushMode: 'single',
        inBrush: { opacity: 1 }, outOfBrush: { opacity: 0.26 }, brushStyle: { borderColor: '#49799a', borderWidth: 2, color: '#6096ba24' } },
      grid: { left: 38, right: 16, top: 50, bottom: 30 },
      xAxis: { type: 'category', data: dates, axisLabel: { hideOverlap: true } }, yAxis: { type: 'value' },
      series: [{ type: 'bar', name: series, data: counts, barMaxWidth: 34 }],
    },
  }
}

function calendarHeatmap(locale: Locale): ChartExample {
  const t = textFor(locale)
  const reviews = [9, 15, 12, 0, 18, 22, 11, 20, 13, 0, 17, 8, 16, 19]
  const data: [string, number][] = Array.from({ length: 61 }, (_, index) => [
    new Date(Date.UTC(2026, 9, index + 1)).toISOString().slice(0, 10), reviews[index % reviews.length],
  ])
  const dayNames = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' }).format(Date.UTC(2026, 10, index + 1)))
  const series = t('복습 카드 수', 'Cards reviewed', '復習カード数')
  return {
    title: t('두 달의 복습 달력', 'Two months of review', '2か月の復習カレンダー'),
    description: t('10월과 11월의 하루 복습량입니다. 가장 옅은 칸은 복습을 쉰 날입니다.', 'Each cell shows reviews on one day in October or November. The lightest cells are rest days.', '10月と11月の1日ごとの復習量です。いちばん薄いマスは復習を休んだ日です。'),
    columns: [t('날짜', 'Date', '日付'), series], rows: data,
    option: {
      tooltip: { ...tooltip, formatter: (params) => {
        const entry = Array.isArray(params) ? params[0] : params
        const day = data[entry.dataIndex]
        return day ? day[0] + ' · ' + series + ': ' + day[1] : ''
      } },
      visualMap: heatLegend(Math.max(...reviews)),
      calendar: { range: ['2026-10-01', '2026-11-30'], left: 28, right: 12, top: 38, bottom: 43, cellSize: ['auto', 'auto'],
        monthLabel: { nameMap: Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, i, 1))) },
        yearLabel: { show: false }, dayLabel: { firstDay: 1, nameMap: dayNames, margin: 5 }, splitLine: { lineStyle: { width: 1, color: '#7594a6' } },
        itemStyle: { color: 'transparent', borderColor: '#94abba', borderWidth: 0.5 } },
      series: [{ name: series, type: 'heatmap', coordinateSystem: 'calendar', data }],
    },
  }
}

function heatmap(locale: Locale): ChartExample {
  const t = textFor(locale)
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, 10, i + 2)))
  const periods = ['06–10', '10–14', '14–18', '18–22']
  const counts = [[3, 5, 2, 4, 3, 1, 2], [5, 2, 6, 3, 4, 6, 5], [2, 3, 4, 2, 5, 8, 7], [8, 7, 9, 7, 6, 5, 4]]
  const data = counts.flatMap((values, period) => values.map((count, weekday) => [weekday, period, count]))
  const measure = t('학습 세션 수', 'Study sessions', '学習回数')
  return {
    title: t('요일과 시간대별 학습', 'Study sessions by weekday and hour', '曜日・時間帯別の学習回数'),
    description: t('지난 4주간 학습을 시작한 시각을 요일과 네 시간 단위로 묶었습니다.', 'Study starts over four weeks are grouped by weekday and four-hour window.', '過去4週間の学習開始時刻を曜日と4時間の時間帯にまとめました。'),
    columns: [t('요일', 'Day', '曜日'), t('시간대', 'Hours', '時間帯'), measure],
    rows: data.map(([weekday, period, count]) => [weekdays[weekday], periods[period], count]),
    option: {
      tooltip: { ...tooltip, formatter: params => {
        const point = data[(Array.isArray(params) ? params[0] : params).dataIndex]
        return weekdays[point[0]] + ' ' + periods[point[1]] + ' · ' + measure + ': ' + point[2]
      } },
      visualMap: heatLegend(9), grid: { left: 51, right: 8, top: 12, bottom: 72 },
      xAxis: { type: 'category', data: weekdays, axisLabel: { interval: 0 } }, yAxis: { type: 'category', data: periods, inverse: true },
      series: [{ type: 'heatmap', name: measure, data, itemStyle: { borderColor: '#fff', borderWidth: 1 } }],
    },
  }
}

function venn(locale: Locale): ChartExample {
  const t = textFor(locale)
  const left = t('읽기', 'Reading', '読解')
  const right = t('듣기', 'Listening', '聴解')
  const rows = [
    [t('읽기만', 'Reading only', '読解のみ'), 23],
    [t('읽기와 듣기', 'Both', '両方'), 14],
    [t('듣기만', 'Listening only', '聴解のみ'), 19],
  ] satisfies [string, number][]
  const description = t('두 학습 활동의 참여자 수입니다. 겹친 부분은 둘 다 한 사람이고, 원의 면적은 인원수에 비례하지 않습니다.', 'The overlap counts learners who did both activities. Read the counts inside each region. Circle areas are schematic.', '二つの学習活動の参加者数です。重なる部分は両方に参加した人を示します。円の面積は人数に比例しません。')
  return {
    title: t('읽기와 듣기에 참여한 학습자', 'Reading and listening participation', '読解・聴解の参加者'),
    description, columns: [t('참여 활동', 'Activity', '参加した活動'), t('학습자 수', 'Learners', '学習者数')], rows,
    option: { series: [{ type: 'custom', coordinateSystem: 'none', silent: true, data: [rows.map(([, count]) => count)],
      renderItem: (_params, api) => {
        const middle = api.getWidth() / 2
        const y = api.getHeight() / 2 + 6
        const r = Math.min(api.getWidth() / 3.65, api.getHeight() / 2.6)
        const a = { cx: middle - r * 0.56, cy: y, r }
        const b = { cx: middle + r * 0.56, cy: y, r }
        return { type: 'group', children: [
          { type: 'circle', shape: a, style: { fill: '#c9dfed', stroke: '#497491', lineWidth: 2 } },
          { type: 'circle', shape: b, style: { fill: '#e3e9ce', stroke: '#6b793c', lineWidth: 2 } },
          { type: 'circle', shape: a, clipPath: { type: 'circle', shape: b }, style: { fill: '#97b4a3', stroke: '#497491', lineWidth: 2 } },
          ...[left, right].map((text, index) => ({ type: 'text' as const, style: {
            text, x: index === 0 ? a.cx - r * 0.18 : b.cx + r * 0.18, y: y - r * 0.45,
            fill: '#152e36', fontSize: 12, align: 'center' as const, verticalAlign: 'middle' as const,
          } })),
          ...rows.map(([, count], index) => ({ type: 'text' as const, style: {
            text: String(count), x: middle + (index - 1) * r * 0.9, y,
            fill: '#102a36', fontSize: 20, fontWeight: 650, align: 'center' as const, verticalAlign: 'middle' as const,
          } })),
        ] }
      },
    }] },
  }
}

function waffle(locale: Locale): ChartExample {
  const t = textFor(locale)
  const rows = [[t('복습 완료', 'Reviewed', '復習済み'), 68], [t('복습 대기', 'Pending', '未復習'), 32]] satisfies [string, number][]
  const series: EChartsOption['series'] = rows.map(([label, count], group) => ({
    type: 'custom', coordinateSystem: 'none', name: label + ' ' + count + '%', silent: true, itemStyle: { color: group === 0 ? '#477f9f' : '#b9c4cf' },
    data: Array.from({ length: count }, (_, index) => (group === 0 ? 0 : rows[0][1]) + index),
    renderItem: (_params, api) => {
      const i = Number(api.value(0))
      const step = Math.min((api.getWidth() - 12) / 10, (api.getHeight() - 52) / 10)
      const x = (api.getWidth() - step * 10) / 2 + i % 10 * step
      const y = 6 + Math.floor(i / 10) * step
      return { type: 'rect', shape: { x, y, width: step - 2, height: step - 2, r: 2 }, style: { fill: api.visual('color') } }
    },
  }))
  return {
    title: t('단어장 100장의 복습 현황', 'Review status of 100 cards', '単語帳100枚の復習状況'),
    description: t('한 칸은 카드 한 장이자 전체의 1%입니다. 왼쪽 위부터 행을 따라 채웠습니다.', 'Each square is one card, or 1% of the list. Squares fill by row from the top left.', '1マスがカード1枚、全体の1%です。左上から行ごとに並べています。'),
    columns: [t('상태', 'Status', '状態'), t('카드 수', 'Cards', '枚数')], rows,
    option: { legend: { bottom: 4, left: 'center', selectedMode: false, icon: 'rect', itemWidth: 10, itemHeight: 10 }, series },
  }
}

function candlestick(locale: Locale): ChartExample {
  const t = textFor(locale)
  const days = ['11/02', '11/03', '11/04', '11/05', '11/06', '11/09', '11/10', '11/11']
  // ECharts orders the four values as open, close, low and high.
  const prices = [[104, 108, 101, 110], [108, 105, 103, 112], [105, 107, 102, 109], [107, 112, 106, 114],
    [112, 109, 108, 115], [109, 110, 105, 112], [110, 114, 108, 116], [114, 111, 109, 117]]
  const dimensions = [t('시가', 'Open', '始値'), t('종가', 'Close', '終値'), t('저가', 'Low', '安値'), t('고가', 'High', '高値')]
  return {
    title: t('가상 지수의 일별 변동', 'Daily range of a fictional index', '架空指数の日別変動'),
    description: t('빈 봉은 상승, 채운 봉은 하락입니다. 꼬리의 양 끝은 그날의 최저점과 최고점입니다.', 'Hollow bodies close higher and filled bodies close lower. The wicks mark the day’s low and high.', '白抜きの足は上昇、塗りつぶしは下落です。ひげの両端はその日の安値と高値です。'),
    columns: [t('날짜', 'Date', '日付'), ...dimensions], rows: prices.map((ohlc, index) => [days[index], ...ohlc]),
    option: {
      tooltip: { ...tooltip, trigger: 'axis' }, grid: { left: 40, right: 12, top: 15, bottom: 32 },
      xAxis: { type: 'category', data: days }, yAxis: { type: 'value', scale: true },
      series: [{ type: 'candlestick', name: t('가상 지수', 'Sample index', '架空指数'), data: prices, dimensions: [t('날짜', 'Date', '日付'), ...dimensions],
        itemStyle: { color: 'transparent', borderColor: '#4985a7', color0: '#b26240', borderColor0: '#a25637', borderWidth: 2 },
      }],
    },
  }
}

export const specialized = {
  'choropleth-map': choropleth,
  'chart-brushing': brushing,
  'calendar-heatmap': calendarHeatmap,
  heatmap,
  'venn-diagram': venn,
  'waffle-chart': waffle,
  'candlestick-chart': candlestick,
}
