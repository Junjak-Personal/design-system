import type { Locale } from '../../locale'
import type { ChartExample } from './chart-example'

const local = (locale: Locale) => (ko: string, en: string, ja: string) => ({ ko, en, ja })[locale]
const grid = { top: 32, right: 18, bottom: 40, left: 40 }

function cardShares(locale: Locale, ring: boolean): ChartExample {
  const t = local(locale)
  const cards = t('카드 수', 'Cards', 'カード数')
  const data = [
    { name: t('복습', 'Review', '復習'), value: 96 },
    { name: t('학습 중', 'Learning', '学習中'), value: 48 },
    { name: t('신규', 'New', '新規'), value: 16 },
  ]
  const total = data.reduce((sum, entry) => sum + entry.value, 0)
  return {
    title: ring ? t('단어장 전체 카드', 'Cards in the vocabulary book', '単語帳の総カード数') : t('학습 상태별 비율', 'Cards by study state', '学習状態別の割合'),
    description: t('복습 카드가 전체의 60%를 차지합니다.', 'Review cards make up 60% of this book.', '復習カードが全体の60%を占めています。'),
    columns: [t('학습 상태', 'Study state', '学習状態'), cards, t('비율 (%)', 'Share (%)', '割合 (%)')],
    rows: data.map(({ name, value }) => [name, value, value / total * 100]),
    option: {
      title: ring ? { text: String(total), subtext: cards, left: 'center', top: '37%', textAlign: 'center', itemGap: 2 } : undefined,
      legend: { bottom: 4, selectedMode: false },
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      series: [{ type: 'pie', name: cards, center: ['50%', '45%'], radius: ring ? ['42%', '70%'] : '70%', padAngle: 2,
        data, label: { position: 'inside', formatter: '{d}%' } }],
    },
  }
}

function polarArea(locale: Locale): ChartExample {
  const t = local(locale)
  const sessions = t('학습 횟수', 'Sessions', '学習回数')
  const data = [6, 2, 22, 38, 31, 44, 72, 35].map((count, i) => ({
    name: String(i * 3).padStart(2, '0') + ':00', count,
  }))
  return {
    title: t('시간대별 학습 시작', 'Study starts by time of day', '時間帯別の学習開始回数'),
    description: t('각 부채꼴은 3시간이며 면적은 그 시간대에 시작한 학습 횟수에 비례합니다.',
      'Each sector covers three hours. Its area represents the number of sessions started.', '各区画は3時間で、面積はその時間帯に開始した学習の回数に比例します。'),
    columns: [t('시작 시각', 'From', '開始時刻'), sessions], rows: data.map(d => [d.name, d.count]),
    option: {
      tooltip: { trigger: 'item' },
      series: [{ type: 'pie', roseType: 'area', radius: [0, '67%'], padAngle: 1, label: { formatter: '{b}' },
        labelLine: { length: 6, length2: 3 },
        // ECharts maps rose values to radius; square roots make sector area proportional to count.
        data: data.map(({ name, count }) => ({ name, value: Math.sqrt(count), tooltip: { formatter: name + ' · ' + sessions + ': ' + count } })) }],
    },
  }
}

function treemap(locale: Locale): ChartExample {
  const t = local(locale)
  const names = [t('여행', 'Travel', '旅行'), t('일상', 'Daily life', '日常')]
  const groups = [
    [[t('교통', 'Transit', '交通'), 36], [t('숙소', 'Lodging', '宿泊'), 22], [t('식당', 'Dining', '飲食店'), 32]],
    [[t('집', 'Home', '家庭'), 24], [t('학교', 'School', '学校'), 16], [t('직장', 'Work', '職場'), 20]],
  ] satisfies [string, number][][]
  const total = groups.flat().reduce((sum, [, count]) => sum + count, 0)
  return {
    title: t('주제별 단어장 크기', 'Vocabulary book sizes by topic', 'テーマ別の単語帳サイズ'),
    description: t('큰 주제 안에서 단어가 많은 단어장일수록 넓은 칸을 차지합니다.', 'Each topic contains vocabulary books sized by their word count.', '大きなテーマの中で、語数の多い単語帳ほど広い面積を占めます。'),
    columns: [t('주제', 'Topic', 'テーマ'), t('단어장', 'Book', '単語帳'), t('단어 수', 'Words', '語数'), t('전체 비율 (%)', 'Share of total (%)', '全体の割合 (%)')],
    rows: groups.flatMap((group, i) => group.map(([name, count]) => [names[i], name, count, +(100 * count / total).toFixed(1)])),
    option: {
      tooltip: { trigger: 'item' },
      series: [{ type: 'treemap', left: 3, right: 3, top: 6, bottom: 6, roam: false, nodeClick: false, breadcrumb: { show: false },
        upperLabel: { show: true, height: 24 }, label: { formatter: '{b}\n{c}' },
        levels: [{ itemStyle: { gapWidth: 4 } }, { itemStyle: { gapWidth: 2 } }],
        data: groups.map((group, i) => ({ name: names[i], children: group.map(([name, value]) => ({ name, value })) })) }],
    },
  }
}

function radar(locale: Locale): ChartExample {
  const t = local(locale)
  const axes = [t('듣기', 'Listening', '聞く'), t('읽기', 'Reading', '読む'), t('쓰기', 'Writing', '書く'), t('말하기', 'Speaking', '話す'), t('어휘', 'Vocabulary', '語彙')]
  const prior = t('지난달', 'Last month', '先月')
  const current = t('이번 달', 'This month', '今月')
  const first = [3, 4, 2, 2, 3], next = [4, 4, 3, 3, 5]
  return {
    title: t('언어 능력 자기 평가', 'Language skill self-assessment', '語学力の自己評価'),
    description: t('다섯 영역을 같은 5점 척도로 평가한 두 달의 기록입니다.', 'Two months of self-ratings share a five-point scale across all skills.', '5項目を同じ5点尺度で自己評価した2か月の記録です。'),
    columns: [t('영역', 'Skill', '項目'), prior, current, t('만점', 'Maximum', '満点')],
    rows: axes.map((axis, i) => [axis, first[i], next[i], 5]),
    option: { legend: { bottom: 0 }, tooltip: { trigger: 'item' },
      radar: { center: ['50%', '45%'], radius: '51%', axisNameGap: 5, splitNumber: 5, indicator: axes.map(name => ({ name, max: 5, min: 0 })) },
      series: [{ type: 'radar', data: [{ name: prior, value: first, lineStyle: { type: 'dashed' }, areaStyle: { opacity: 0.07 } },
        { name: current, value: next, symbol: 'diamond', areaStyle: { opacity: 0.12 } }] }] },
  }
}

function scatter(locale: Locale): ChartExample {
  const t = local(locale)
  const minutes = t('학습 시간 (분)', 'Study time (min)', '学習時間 (分)')
  const count = t('복습 카드 수', 'Cards reviewed', '復習カード数')
  const sessions = Array.from({ length: 36 }, (_, i) => {
    const duration = 5 + (i * 7) % 31
    return { name: 'S' + (i + 1), value: [duration, Math.round(duration * 1.35) + (i * 3) % 13] }
  })
  return {
    title: t('학습 시간과 복습량', 'Study time and review volume', '学習時間と復習量'),
    description: t('점 하나는 한 번의 학습입니다. 오른쪽 위에 있을수록 오래 공부하고 더 많은 카드를 복습했습니다.',
      'Each dot is one session. Longer sessions with more reviews appear toward the upper right.', '1点が1回の学習です。右上ほど学習時間が長く、復習したカードが多いことを示します。'),
    columns: [t('세션', 'Session', 'セッション'), minutes, count], rows: sessions.map(({ name, value }) => [name, ...value]),
    option: { grid, tooltip: { trigger: 'item' },
      xAxis: { type: 'value', name: minutes, nameLocation: 'middle', nameGap: 25 },
      yAxis: { type: 'value', name: count, nameLocation: 'end', nameGap: 8, nameTextStyle: { align: 'left' } },
      series: [{ type: 'scatter', dimensions: [minutes, count], data: sessions, symbolSize: 9, itemStyle: { opacity: 0.8, borderColor: '#fff', borderWidth: 1 } }] },
  }
}

function bubbles(locale: Locale): ChartExample {
  const t = local(locale)
  const minutes = t('평균 학습 시간 (분)', 'Mean duration (min)', '平均学習時間 (分)')
  const rate = t('정답률 (%)', 'Accuracy (%)', '正答率 (%)')
  const users = t('학습자 수', 'Learners', '学習者数')
  const levels = ['N5', 'N4', 'N3', 'N2', 'N1']
  const points = [[7, 88, 110], [13, 75, 90], [18, 80, 64], [24, 64, 42], [29, 72, 30]]
  return {
    title: t('급수별 퀴즈 결과', 'Quiz results by JLPT level', '級別のクイズ結果'),
    description: t('가로축은 평균 학습 시간, 세로축은 정답률이며 원의 면적은 학습자 수입니다.',
      'Each level sits at its mean study time and accuracy. Circle area represents learners.', '横軸は平均学習時間、縦軸は正答率、円の面積は学習者数です。'),
    columns: [t('급수', 'Level', '級'), minutes, rate, users], rows: points.map((value, i) => [levels[i], ...value]),
    option: { grid, tooltip: { trigger: 'item' },
      xAxis: { type: 'value', min: 0, max: 35, name: minutes, nameLocation: 'middle', nameGap: 25 },
      yAxis: { type: 'value', min: 50, max: 100, name: rate, nameTextStyle: { align: 'left' } },
      series: [{ type: 'scatter', dimensions: [minutes, rate, users], encode: { x: 0, y: 1, tooltip: [0, 1, 2] },
        label: { show: true, formatter: '{b}', position: 'inside', fontSize: 10 },
        data: points.map((value, i) => ({ name: levels[i], value, symbolSize: 4 * Math.sqrt(value[2]) })) }] },
  }
}

function boxes(locale: Locale): ChartExample {
  const t = local(locale)
  const seconds = t('응답 시간 (초)', 'Response time (s)', '回答時間 (秒)')
  const levels = ['N5', 'N4', 'N3', 'N2', 'N1']
  const summaries = [[2, 4, 6, 9, 15], [3, 6, 9, 13, 21], [4, 7, 11, 17, 26], [6, 10, 14, 20, 32], [8, 13, 17, 24, 39]]
  const outliers = [[], [30], [], [42], [48]]
  return {
    title: t('급수별 퀴즈 응답 시간', 'Quiz response times by level', '級別のクイズ回答時間'),
    description: t('상자는 가운데 50%, 상자 안의 선은 중앙값입니다. 마름모는 다른 응답보다 오래 걸린 사례입니다.',
      'Boxes span the middle 50% of responses. The line marks the median and diamonds mark unusually slow answers.', '箱は中央50%、中の線は中央値です。ひし形は例外的に時間のかかった回答です。'),
    columns: [t('급수', 'Level', '級'), t('아래 수염 (초)', 'Low whisker (s)', '下ひげ (秒)'), 'Q1 (s)', t('중앙값 (초)', 'Median (s)', '中央値 (秒)'),
      'Q3 (s)', t('위 수염 (초)', 'High whisker (s)', '上ひげ (秒)'), t('이상치 (초)', 'Outliers (s)', '外れ値 (秒)')],
    rows: summaries.map((summary, i) => [levels[i], ...summary, outliers[i].join(', ') || '—']),
    option: { grid, tooltip: { trigger: 'item' },
      xAxis: { type: 'category', data: levels }, yAxis: { type: 'value', name: seconds, nameTextStyle: { align: 'left' } },
      series: [{ type: 'boxplot', name: seconds, data: summaries },
        { type: 'scatter', name: t('이상치', 'Outliers', '外れ値'), symbol: 'diamond', symbolSize: 9,
          data: outliers.flatMap((values, i) => values.map(value => [levels[i], value])) }] },
  }
}

function histogram(locale: Locale): ChartExample {
  const t = local(locale)
  const duration = t('학습 시간 (분)', 'Study time (min)', '学習時間 (分)')
  const sessions = t('학습 횟수', 'Sessions', '学習回数')
  const counts = [3, 10, 18, 15, 8, 5, 1]
  const bins = counts.map((count, i) => ({ from: i * 5, to: (i + 1) * 5, count }))
  return {
    title: t('한 번에 공부한 시간', 'Length of study sessions', '1回あたりの学習時間'),
    description: t('각 막대는 5분 구간입니다. 10분 이상 15분 미만 구간에 학습이 가장 많습니다.',
      'Each bin includes its lower bound and excludes its upper bound. The most common session lasted 10 to under 15 minutes.',
      '各棒は5分ごとの区間で、下限を含み上限を含みません。10分以上15分未満の学習が最多です。'),
    columns: [t('이상 (분)', 'From, inclusive (min)', '下限を含む (分)'), t('미만 (분)', 'To, exclusive (min)', '上限を含まない (分)'), sessions],
    rows: bins.map(({ from, to, count }) => [from, to, count]),
    option: { grid, tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'category', data: bins.map(bin => bin.from + '–' + bin.to), name: duration, nameLocation: 'middle', nameGap: 25,
        axisLabel: { hideOverlap: true, fontSize: 10 } },
      yAxis: { type: 'value', name: sessions, nameTextStyle: { align: 'left' }, minInterval: 1 },
      series: [{ type: 'bar', name: sessions, data: counts, barWidth: '100%', itemStyle: { borderWidth: 1, borderColor: '#fff' } }] },
  }
}

function gauge(locale: Locale): ChartExample {
  const t = local(locale)
  const current = 78, target = 85
  const rate = t('정답률', 'Accuracy', '正答率')
  const goal = t('목표', 'Target', '目標')
  return {
    title: t('복습 퀴즈 정답률', 'Review quiz accuracy', '復習クイズの正答率'),
    description: t('이번 주 정답률은 78%로 목표인 85%보다 7%p 낮습니다.', 'This week’s accuracy is 78%, seven percentage points below the 85% target.', '今週の正答率は78%で、目標の85%を7ポイント下回っています。'),
    columns: [t('지표', 'Metric', '指標'), t('현재 (%)', 'Current (%)', '現在 (%)'), t('목표 (%)', 'Target (%)', '目標 (%)'),
      t('최솟값 (%)', 'Minimum (%)', '最小 (%)'), t('최댓값 (%)', 'Maximum (%)', '最大 (%)')],
    rows: [[rate, current, target, 0, 100]],
    option: { tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
      series: [{ type: 'gauge', startAngle: 180, endAngle: 0, center: ['50%', '69%'], radius: '81%', min: 0, max: 100,
        splitNumber: 20, axisLine: { lineStyle: { width: 12 } }, progress: { show: true, width: 12 },
        pointer: { length: '62%', width: 4 }, axisTick: { show: false }, splitLine: { length: 5, distance: 3, lineStyle: { width: 1 } },
        axisLabel: { distance: 11, formatter: (value: number) => value === target ? goal + ' ' + target + '%' : value === 0 || value === 100 ? value + '%' : '' },
        title: { offsetCenter: [0, '23%'], fontSize: 13 }, detail: { offsetCenter: [0, '0%'], formatter: '{value}%', fontSize: 25 },
        data: [{ value: current, name: rate }] }] },
  }
}

export const distributions = {
  'pie-chart': (locale: Locale) => cardShares(locale, false),
  'donut-chart': (locale: Locale) => cardShares(locale, true),
  'polar-area-chart': polarArea,
  treemap,
  'radar-chart': radar,
  'scatter-plot': scatter,
  'bubble-chart': bubbles,
  'box-plot': boxes,
  histogram,
  gauge,
}
