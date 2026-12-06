import type { Locale } from '../../lib/locale'
import type { MatrixPickerOptions, MatrixPoint } from './matrix-model'

export type SakeTastePoint = MatrixPoint & { axes: 'dryness-body' }

export function tastePosition(point: MatrixPoint): SakeTastePoint {
  return { x: point.x, y: point.y, axes: 'dryness-body' }
}

export function recordedTaste(point?: MatrixPoint | null) {
  return point && 'axes' in point && point.axes === 'dryness-body' ? point : null
}

const copy = {
  ko: {
    label: '단맛과 바디', dryness: '단맛과 드라이함', body: '바디',
    x: ['달콤함', '약간 달콤함', '단맛 중간', '약간 드라이함', '드라이함'],
    y: ['가벼움', '약간 가벼움', '중간 바디', '약간 진함', '진함'],
  },
  en: {
    label: 'Sweetness and body', dryness: 'Sweet to dry', body: 'Body',
    x: ['Sweet', 'Off-dry', 'Medium', 'Slightly dry', 'Dry'],
    y: ['Light', 'Medium-light', 'Medium-bodied', 'Medium-full', 'Full-bodied'],
  },
  ja: {
    label: '甘辛と濃淡', dryness: '甘辛', body: '濃淡',
    x: ['甘口', 'やや甘口', '中口', 'やや辛口', '辛口'],
    y: ['淡麗', 'やや淡麗', '中程度', 'やや濃醇', '濃醇'],
  },
} as const

export function sakeMatrixOptions(locale: Locale): MatrixPickerOptions {
  const { label, dryness, body, x, y } = copy[locale]
  return {
    label,
    xAxis: {label: dryness, low: x[0], high: x[4]},
    yAxis: {label: body, low: y[0], high: y[4]},
    formatPoint: point => x[point.x - 1] + ' · ' + y[point.y - 1],
  }
}
