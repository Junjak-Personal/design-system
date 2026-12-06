import type { Locale } from '../../locale'
import type { ChartExample } from './chart-example'

function text(locale: Locale, ko: string, en: string, ja: string) {
  return { ko, en, ja }[locale]
}

const grid = { top: 24, bottom: 36, left: 44, right: 24 }
const day = 86_400_000
function formatDay(locale: Locale, timestamp: number) {
  return new Intl.DateTimeFormat(locale, { month: 'numeric', day: 'numeric', timeZone: 'UTC' }).format(timestamp)
}

function barChart(locale: Locale): ChartExample {
  const topics = [
    text(locale, '산책', 'Walks', '散歩'), text(locale, '카페', 'Cafés', 'カフェ'),
    text(locale, '서점', 'Bookshops', '書店'), text(locale, '전시', 'Exhibitions', '展示'),
  ]
  const counts = [42, 31, 24, 15]
  const unit = text(locale, '노트 수', 'Notes', 'ノート数')
  return {
    title: text(locale, '주제별 산책 노트', 'Field notes by topic', 'テーマ別の散歩ノート'),
    description: text(locale, '노트를 많이 기록한 주제부터 정렬했습니다.', 'Topics are ordered by their number of notes.', '記録したノートが多い順に並べています。'),
    columns: [text(locale, '주제', 'Topic', 'テーマ'), unit], rows: topics.map((topic, i) => [topic, counts[i]]),
    option: { grid: { ...grid, left: 82, right: 34 }, xAxis: { type: 'value', min: 0, splitNumber: 4 },
      yAxis: { type: 'category', inverse: true, data: topics },
      series: [{ type: 'bar', name: unit, barMaxWidth: 26, label: { show: true, position: 'right' }, data: counts }] },
  }
}

function monthLabels(locale: Locale) {
  const format = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' })
  return Array.from({ length: 6 }, (_, i) => format.format(Date.UTC(2026, i + 3, 1)))
}

function columnChart(locale: Locale): ChartExample {
  const months = monthLabels(locale)
  const counts = [12, 17, 15, 21, 18, 24]
  const unit = text(locale, '추가한 장소', 'Places added', '追加した場所')
  return {
    title: text(locale, '월별 새 장소', 'New places each month', '月別の新しい場所'),
    description: text(locale, '4월부터 9월까지 지도에 추가한 장소 수입니다.', 'Places added to the map from April through September.', '4月から9月に地図に追加した場所の数です。'),
    columns: [text(locale, '월', 'Month', '月'), unit], rows: months.map((month, i) => [month, counts[i]]),
    option: { grid, xAxis: { type: 'category', data: months }, yAxis: { type: 'value', min: 0, splitNumber: 4 },
      series: [{ name: unit, type: 'bar', barMaxWidth: 32, label: { show: true, position: 'top' }, data: counts }] },
  }
}

function stackedBarChart(locale: Locale): ChartExample {
  const months = monthLabels(locale)
  const categories = [
    { label: text(locale, '읽기', 'Reading', '読む'), minutes: [30, 40, 34, 46, 44, 52] },
    { label: text(locale, '듣기', 'Listening', '聞く'), minutes: [24, 18, 30, 28, 36, 38] },
    { label: text(locale, '말하기', 'Speaking', '話す'), minutes: [12, 19, 15, 20, 26, 24] },
  ]
  return {
    title: text(locale, '활동별 학습 시간', 'Study time by activity', '学習内容別の時間'),
    description: text(locale, '월별 학습 시간을 분 단위로 쌓아 전체와 구성을 함께 보여 줍니다.', 'Each column adds up the minutes spent reading, listening and speaking that month.', '月ごとに読む・聞く・話す時間を分単位で積み上げています。'),
    columns: [text(locale, '월', 'Month', '月'), ...categories.map(row => row.label)],
    rows: months.map((month, i) => [month, ...categories.map(row => row.minutes[i])]),
    option: { grid: { ...grid, top: 50 }, legend: { type: 'scroll', top: 0 }, tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: months }, yAxis: { type: 'value', min: 0, splitNumber: 4 },
      series: categories.map(row => ({ name: row.label, type: 'bar', stack: 'minutes', barMaxWidth: 34, data: row.minutes })) },
  }
}

function dayLabels(locale: Locale, count: number) {
  return Array.from({ length: count }, (_, i) => formatDay(locale, Date.UTC(2026, 9, 12 + i)))
}

function lineChart(locale: Locale): ChartExample {
  const dates = dayLabels(locale, 7)
  const reading = text(locale, '읽기', 'Reading', '読み')
  const listening = text(locale, '듣기', 'Listening', '聞き取り')
  const read = [72, 75, 73, 80, 77, 84, 86]
  const heard = [58, 64, 67, 65, 71, 73, 78]
  return {
    title: text(locale, '읽기·듣기 퀴즈 정답률', 'Reading and listening accuracy', '読みと聞き取りの正答率'),
    description: text(locale, '같은 일주일 동안 두 퀴즈의 정답률을 비교합니다.', 'Compare the two quiz modes over the same seven days.', '同じ7日間の2種類のクイズの正答率を比べます。'),
    columns: [text(locale, '날짜', 'Date', '日付'), reading + ' (%)', listening + ' (%)'],
    rows: dates.map((date, i) => [date, read[i], heard[i]]),
    option: { grid: { ...grid, left: 48, top: 48 }, legend: { top: 0 }, tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: dates }, yAxis: { type: 'value', min: 0, max: 100, splitNumber: 4, axisLabel: { formatter: '{value}%' } },
      series: [{ type: 'line', name: reading, symbol: 'circle', data: read },
        { type: 'line', name: listening, symbol: 'diamond', lineStyle: { type: 'dashed' }, data: heard }] },
  }
}

function areaChart(locale: Locale): ChartExample {
  const dates = dayLabels(locale, 10)
  const listeners = [28, 34, 29, 43, 47, 39, 46, 52, 50, 61]
  const unit = text(locale, '참여자 수', 'Participants', '参加者数')
  return {
    title: text(locale, '낭독 모임 참여자', 'Reading circle attendance', '朗読会の参加者'),
    description: text(locale, '열흘 동안 낭독에 참여한 인원을 날짜별로 표시합니다.', 'Daily attendance at a ten-day reading circle.', '10日間の朗読会に参加した人数を日別に示します。'),
    columns: [text(locale, '날짜', 'Date', '日付'), unit], rows: dates.map((date, i) => [date, listeners[i]]),
    option: { grid, tooltip: { trigger: 'axis' }, xAxis: { type: 'category', boundaryGap: false, data: dates, axisLabel: { hideOverlap: true } },
      yAxis: { type: 'value', min: 0, splitNumber: 4 }, series: [{ type: 'line', name: unit, showSymbol: false,
        lineStyle: { width: 3 }, areaStyle: { opacity: 0.22 }, data: listeners }] },
  }
}

function sparkline(locale: Locale): ChartExample {
  const dates = dayLabels(locale, 14)
  const minutes = [18, 21, 19, 24, 23, 28, 25, 24, 30, 32, 28, 31, 34, 36]
  const start = minutes[0]
  const end = minutes[minutes.length - 1]
  const unit = text(locale, '학습 시간(분)', 'Study time (min)', '学習時間（分）')
  return {
    title: text(locale, '하루 학습 시간', 'Daily study time', '1日の学習時間'),
    description: text(locale, `최근 14일 동안 ${start}분에서 ${end}분으로 늘었습니다.`, `Over 14 days, study time went from ${start} to ${end} minutes.`, `直近14日間で${start}分から${end}分に増えました。`),
    columns: [text(locale, '날짜', 'Date', '日付'), unit], rows: dates.map((date, i) => [date, minutes[i]]),
    option: { grid: { width: '58%', height: 48, left: 'center', top: 'middle' },
      xAxis: { type: 'category', show: false, boundaryGap: false, data: dates }, yAxis: { type: 'value', show: false, scale: true },
      series: [{ type: 'line', name: unit, showSymbol: false, lineStyle: { width: 3 }, data: minutes,
        markPoint: { symbol: 'circle', symbolSize: 8, label: { show: false }, data: [{ name: dates[dates.length - 1], coord: [dates[dates.length - 1], end] }] } }] },
  }
}

function slopeChart(locale: Locale): ChartExample {
  const periods = [text(locale, '봄', 'Spring', '春'), text(locale, '가을', 'Autumn', '秋')]
  const groups = [
    { name: text(locale, '산책', 'Walks', '散歩'), values: [42, 51] },
    { name: text(locale, '서점', 'Books', '書店'), values: [36, 29] },
    { name: text(locale, '전시', 'Art', '展示'), values: [22, 40] },
  ]
  return {
    title: text(locale, '모임별 봄·가을 참여 인원', 'Circle attendance across two seasons', '春と秋の活動別参加人数'),
    description: text(locale, '각 선은 한 모임의 봄과 가을 참여 인원을 잇습니다.', 'Each line connects the spring and autumn counts for one circle.', '各線が同じ活動の春と秋の参加人数を結んでいます。'),
    columns: [text(locale, '모임', 'Circle', '活動'), ...periods], rows: groups.map(group => [group.name, ...group.values]),
    option: { grid: { left: 32, right: 92, top: 24, bottom: 38 }, xAxis: { type: 'category', boundaryGap: false, data: periods },
      yAxis: { type: 'value', show: false, min: 15, max: 58 },
      series: groups.map(group => ({ type: 'line', name: group.name, symbolSize: 8,
        endLabel: { show: true, formatter: '{a} {c}' },
        data: [{ value: group.values[0], label: { show: true, position: 'left' } }, group.values[1]] })) },
  }
}

function waterfallChart(locale: Locale): ChartExample {
  const stages = [
    text(locale, '시작', 'Start', '開始'), text(locale, '신규', 'New', '新規'),
    text(locale, '복원', 'Restore', '復元'), text(locale, '정리', 'Retire', '整理'), text(locale, '마감', 'End', '終了'),
  ]
  const opening = 120
  const changes = [32, 8, -15]
  const balance = [opening]
  for (const change of changes) balance.push(balance[balance.length - 1] + change)
  const closing = balance[balance.length - 1]
  const values = [opening, ...changes, closing]
  const offsets = [0, ...changes.map((_, i) => Math.min(balance[i], balance[i + 1])), 0]
  const total = text(locale, '보유 카드', 'Cards held', '保有カード')
  const change = text(locale, '증감', 'Change', '増減')
  const rows = stages.map((stage, i) => [stage, i === 0 || i === stages.length - 1 ? '—' : changes[i - 1], balance[i] ?? closing])
  const seriesData = values.map((value, i) => {
    const signed = i === 0 || i === values.length - 1 || value < 0 ? String(value) : '+' + value
    return { value: Math.abs(value), label: { formatter: signed }, tooltip: { formatter: stages[i] + ' · ' + signed + ' / ' + total + ' ' + rows[i][2] } }
  })
  return {
    title: text(locale, '단어 카드 수의 변화', 'How the card collection changed', '単語カード数の変化'),
    description: text(locale, '시작 카드 수에 신규·복원 카드를 더하고 정리한 카드를 뺐습니다.', 'New and restored cards add to the opening balance. Retired cards reduce it.', '開始時のカード数に新規と復元分を足し、整理した分を引いています。'),
    columns: [text(locale, '단계', 'Stage', '段階'), change, total], rows,
    option: { grid, xAxis: { type: 'category', data: stages }, yAxis: { type: 'value', min: 0, splitNumber: 4 },
      series: [{ type: 'bar', stack: 'balance', barMaxWidth: 35, data: offsets, silent: true,
        tooltip: { show: false }, itemStyle: { color: 'transparent' }, emphasis: { disabled: true } },
      { type: 'bar', name: total, stack: 'balance', barMaxWidth: 35, data: seriesData, label: { show: true, position: 'top' } }] },
  }
}

function bulletChart(locale: Locale): ChartExample {
  const actual = text(locale, '실제', 'Actual', '実績')
  const target = text(locale, '목표', 'Target', '目標')
  const rows = [
    { name: text(locale, '읽기', 'Reading', '読み'), value: 84, target: 80 },
    { name: text(locale, '듣기', 'Listening', '聞き取り'), value: 71, target: 85 },
    { name: text(locale, '쓰기', 'Writing', '書き取り'), value: 77, target: 90 },
  ]
  return {
    title: text(locale, '영역별 목표 정답률', 'Quiz accuracy against targets', '分野別の目標正答率'),
    description: text(locale, '막대는 실제 정답률, 세로선은 목표입니다. 배경 구간의 경계는 60%와 80%입니다.', 'Bars show accuracy and vertical marks show targets. Background bands change at 60% and 80%.', '棒は正答率、縦線は目標です。背景の区間は60%と80%で切り替わります。'),
    columns: [text(locale, '영역', 'Skill', '分野'), actual + ' (%)', target + ' (%)'], rows: rows.map(row => [row.name, row.value, row.target]),
    option: { grid: { ...grid, left: 72, right: 28, top: 48 }, legend: { top: 0, selectedMode: false },
      xAxis: { type: 'value', min: 0, max: 100, interval: 20, axisLabel: { formatter: '{value}%' } },
      yAxis: { type: 'category', inverse: true, data: rows.map(row => row.name) },
      series: [{ type: 'bar', name: actual, barMaxWidth: 16, data: rows.map(row => row.value),
        markArea: { silent: true, data: [
          [{ xAxis: 0, itemStyle: { color: 'rgba(125,125,125,.08)' } }, { xAxis: 60 }],
          [{ xAxis: 60, itemStyle: { color: 'rgba(125,125,125,.17)' } }, { xAxis: 80 }],
          [{ xAxis: 80, itemStyle: { color: 'rgba(125,125,125,.28)' } }, { xAxis: 100 }],
        ] } },
      { type: 'scatter', name: target, symbol: 'rect', symbolSize: [4, 30], itemStyle: { opacity: 1 },
        encode: { x: 0, y: 1, tooltip: [0] }, data: rows.map(row => [row.target, row.name]) }] },
  }
}

export function buildGantt(locale: Locale, delayDays = 0): ChartExample {
  const start = Date.UTC(2026, 9, 5)
  const extra = Number.isFinite(delayDays) ? Math.max(0, Math.trunc(delayDays)) : 0
  const tasks = [
    { label: text(locale, '자료 수집', 'Research', '資料収集'), days: 3 + extra },
    { label: text(locale, '원고 작성', 'Draft', '執筆'), days: 4 },
    { label: text(locale, '교정', 'Review', '校正'), days: 2 },
    { label: text(locale, '발행', 'Publish', '公開'), days: 1 },
  ]
  let next = start
  const schedule = tasks.map(task => {
    const from = next
    next += task.days * day
    return { ...task, from, until: next }
  })
  const date = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
  const duration = text(locale, '기간(일)', 'Duration (days)', '期間（日）')
  return {
    title: text(locale, '산책 가이드 발행 일정', 'Walking guide publication schedule', '散歩ガイドの刊行日程'),
    description: text(locale, '자료 수집이 끝나면 원고 작성, 교정, 발행이 차례로 이어집니다.', 'Drafting starts after research. Review and publication follow in sequence.', '資料収集の後に執筆・校正・公開を順番に進めます。'),
    columns: [text(locale, '작업', 'Task', '作業'), text(locale, '시작일', 'Start', '開始日'), text(locale, '종료일', 'Finish', '終了日'), duration],
    rows: schedule.map(task => [task.label, date.format(task.from), date.format(task.until - day), task.days]),
    option: { useUTC: true, grid: { ...grid, left: 80, right: 20 },
      xAxis: { type: 'time', min: start, max: next, minInterval: day, splitNumber: 4,
        axisLabel: { formatter: (value: number) => formatDay(locale, value), hideOverlap: true } },
      yAxis: { type: 'category', inverse: true, data: schedule.map(task => task.label) },
      series: [{ type: 'custom', name: duration, encode: { x: [1, 2], y: 0, tooltip: [3] },
        data: schedule.map((task, i) => ({ name: task.label, value: [i, task.from, task.until, task.days],
          tooltip: { formatter: task.label + ' · ' + date.format(task.from) + ' – ' + date.format(task.until - day) } })),
        renderItem: (_, api) => {
          const [left, y] = api.coord([api.value(1), api.value(0)])
          const [right] = api.coord([api.value(2), api.value(0)])
          return { type: 'rect', shape: { x: left, y: y - 9, width: right - left, height: 18, r: 3 },
            style: { fill: api.visual('color') } }
        } }] },
  }
}

export const trends = {
  'bar-chart': barChart,
  'column-chart': columnChart,
  'stacked-bar-chart': stackedBarChart,
  'line-chart': lineChart,
  'area-chart': areaChart,
  sparkline,
  'slope-chart': slopeChart,
  'waterfall-chart': waterfallChart,
  'bullet-chart': bulletChart,
  'gantt-chart': buildGantt,
} satisfies Record<string, (locale: Locale) => ChartExample>
