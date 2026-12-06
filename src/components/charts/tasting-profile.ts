import type { EChartsOption } from 'echarts'
import type { Locale } from '../../lib/locale'

import type { MatrixPoint } from '../forms/matrix-model'

import type { SakeTastePoint } from '../forms/sake-matrix'

import type { WhiskyStageNotes } from './tasting-signatures'

export type TastingBeverage = 'beer' | 'whisky' | 'sake'
export const tastingScale = [0, 1, 2, 3, 4, 5] as const
export type TastingIntensity = typeof tastingScale[number]

// Each preset describes one drinker's impressions. Scales can be scored independently.
const presets = {
  beer: {
    aroma: ['floral', 'citrus', 'tropicalFruit', 'pine', 'herbal', 'malt', 'caramel', 'roast', 'banana', 'spice'],
    palate: ['bitterness', 'sweetness', 'acidity', 'body', 'carbonation', 'dryFinish'],
  },
  whisky: {
    aroma: ['floral', 'fruit', 'citrus', 'driedFruit', 'malt', 'vanilla', 'caramel', 'oak', 'spice', 'smoke'],
    palate: ['sweetness', 'warmth', 'body', 'oiliness', 'astringency', 'finish'],
  },
  sake: {
    aroma: ['floral', 'fruit', 'banana', 'rice', 'koji', 'dairy', 'nuts', 'driedFruit', 'caramel', 'toast'],
    palate: ['sweetness', 'acidity', 'umami', 'bitterness', 'body', 'finish'],
  },
} as const

export type TastingAttribute = (typeof presets)[TastingBeverage]['aroma' | 'palate'][number]
export type TastingExtraAttribute = { hidden?: boolean } & (
  | { group: 'aroma'; key: string; label: string; color?: string }
  | { group: 'palate'; key: string; label: string }
)
export type TastingScores = Partial<Record<string, TastingIntensity>>
export type TastingNotes = Partial<Record<string, string>>
export interface TastingProfileProps {
  beverage: TastingBeverage
  label: string
  scores: TastingScores
  whiskyStageNotes?: WhiskyStageNotes
  expandPalateDetails?: boolean
  sakePoint?: MatrixPoint | SakeTastePoint | null
  attributes?: readonly TastingExtraAttribute[]
  notes?: TastingNotes
}

const labels = {
  floral: ['플로럴','Floral','花'], citrus: ['시트러스','Citrus','柑橘'], herbal: ['허브','Herbal','ハーブ'],
  tropicalFruit: ['열대과일','Tropical fruit','トロピカルフルーツ'], pine: ['솔향','Pine','松'],
  banana: ['바나나','Banana','バナナ'], dryFinish: ['끝맛의 드라이함','Finish dryness','後味のドライさ'],
  malt: ['맥아','Malt','麦芽'], caramel: ['캐러멜','Caramel','カラメル'], roast: ['로스팅','Roast','焙煎'],
  driedFruit: ['말린 과일', 'Dried fruit', 'ドライフルーツ'], toast: ['토스트', 'Toast', 'トースト'],
  oiliness: ['오일리함', 'Oily texture', 'オイリーさ'],
  fruit: ['과실','Fruit','果実'], vanilla: ['바닐라','Vanilla','バニラ'], oak: ['오크','Oak','オーク'],
  spice: ['향신료','Spice','スパイス'], smoke: ['스모크','Smoke','煙'], rice: ['쌀','Rice','米'],
  koji: ['누룩','Koji','米麹'], dairy: ['유제품','Dairy','乳製品'], nuts: ['견과','Nuts','ナッツ'],
  sweetness: ['단맛','Sweetness','甘味'], acidity: ['산미','Acidity','酸味'], bitterness: ['쓴맛','Bitterness','苦味'],
  body: ['바디','Body','ボディ'], carbonation: ['탄산감','Carbonation','炭酸感'], warmth: ['온감','Warmth','温感'],
  astringency: ['떫은맛','Astringency','渋味'], umami: ['감칠맛','Umami','旨味'], finish: ['여운 길이','Finish length','余韻の長さ'],
} satisfies Record<TastingAttribute, [string, string, string]>
const languageIndex = { ko: 0, en: 1, ja: 2 } as const
const colors: Record<(typeof presets)[TastingBeverage]['aroma'][number], string> = {
  floral:'#c7739c', citrus:'#d9a43c', herbal:'#71a880', malt:'#c99352', caramel:'#ac7350', roast:'#807087',
  tropicalFruit:'#e18f50', pine:'#498e79', banana:'#ccba5e',
  driedFruit:'#9f6475', toast:'#bc8e63',
  fruit:'#dd995a', vanilla:'#cfb568', oak:'#a77d56', spice:'#c56c58', smoke:'#8595aa',
  rice:'#cdbf86', koji:'#90a16b', dairy:'#80a5b4', nuts:'#a67f5b',
}
export const tastingCopy = {
  ko: { remove:(label: string) => label + ' 제거', details:'맛·질감 세부 기록', clear:'선택 해제', group:'항목 종류', name:'새 항목 이름', add:'항목 추가', duplicate:'이미 있는 항목입니다.', aroma:'향', palate:'맛과 질감', noPalate:'맛·질감 항목이 없습니다.', unrated:'미기록', note:'시음 메모', scale:'강도 0–5', empty:'기록한 향이 없습니다.' },
  en: { remove:(label: string) => 'Remove ' + label, details:'Palate details', clear:'Clear selection', group:'Attribute group', name:'New attribute name', add:'Add attribute', duplicate:'This attribute already exists.', aroma:'Aroma', palate:'Palate and texture', noPalate:'No palate attributes.', unrated:'Unrated', note:'Tasting note', scale:'Intensity 0–5', empty:'No aromas recorded.' },
  ja: { remove:(label: string) => label + 'を削除', details:'味わいと質感の詳細', clear:'選択を解除', group:'項目の種類', name:'新しい項目名', add:'項目を追加', duplicate:'この項目はすでにあります。', aroma:'香り', palate:'味わいと質感', noPalate:'味わいと質感の項目はありません。', unrated:'未記録', note:'テイスティングメモ', scale:'強度 0–5', empty:'香りは未記録です。' },
}
type TastingRow = { key: string; label: string }
type TastingRows = { aroma: (TastingRow & {color: string})[]; palate: TastingRow[] }

export function tastingRows(beverage: TastingBeverage, locale: Locale, attributes: readonly TastingExtraAttribute[] = []): TastingRows {
  const name = (key: TastingAttribute) => labels[key][languageIndex[locale]]
  const rows: TastingRows = {
    aroma: presets[beverage].aroma.map(key => ({key, label:name(key), color:colors[key]})),
    palate: presets[beverage].palate.map(key => ({key, label:name(key)})),
  }
  const keys = new Set([...rows.aroma, ...rows.palate].map(row => row.key))
  for (const attr of attributes) {
    if (!attr.key.trim() || !attr.label.trim() || keys.has(attr.key) || attr.key in Object.prototype) continue
    keys.add(attr.key)
    if (attr.group === 'aroma') {
      rows.aroma.push({key:attr.key, label:attr.label, color:attr.color ?? ['#7697bc','#ad7392','#6caa9a'][rows.aroma.length % 3]})
    } else {
      rows.palate.push({key:attr.key, label:attr.label})
    }
  }
  return rows
}

export function visibleTastingRows(rows: TastingRows, attributes: readonly TastingExtraAttribute[] = []): TastingRows {
  const hidden = new Set(attributes.filter(attr => attr.hidden).map(attr => attr.key))
  return {
    aroma:rows.aroma.filter(row => !hidden.has(row.key)),
    palate:rows.palate.filter(row => !hidden.has(row.key)),
  }
}

export function removeTastingAttribute(attributes: readonly TastingExtraAttribute[] = [], row: TastingExtraAttribute) {
  if (attributes.some(attr => attr.key === row.key)) {
    return attributes.map(attr => attr.key === row.key ? {...attr, hidden:true} : attr)
  }
  return [...attributes, {...row, hidden:true}]
}

function normalizedLabel(label: string) {
  return label.trim().normalize('NFC').toLowerCase()
}

export function addTastingAttribute(rows: TastingRows, attributes: readonly TastingExtraAttribute[] = [], group: TastingExtraAttribute['group'], input: string) {
  const label = normalizedLabel(input)
  if (!label) return
  const matching = rows[group].find(row => normalizedLabel(row.label) === label)
  if (matching && attributes.some(attr => attr.key === matching.key && attr.hidden)) {
    return attributes.map(attr => attr.key === matching.key ? {...attr, hidden:false} : attr)
  }
  const next = newTastingAttribute(rows, group, input)
  if (next) return [...attributes, next]
}

export function newTastingAttribute(rows: TastingRows, group: TastingExtraAttribute['group'], input: string): TastingExtraAttribute | undefined {
  const label = input.trim().normalize('NFC')
  if (!label || rows[group].some(row => normalizedLabel(row.label) === normalizedLabel(label))) return
  const keys = new Set([...rows.aroma, ...rows.palate].map(row => row.key))
  let index = 1
  while (keys.has('custom-' + group + '-' + index)) index++
  return { key:'custom-' + group + '-' + index, group, label }
}
export function changeIntensity(scores: TastingScores, key: string, input: string): TastingScores {
  const result = { ...scores }
  if (input === '') delete result[key]
  else {
    const value = tastingScale.find(n => String(n) === input)
    if (value === undefined) return scores
    result[key] = value
  }
  return result
}
export function changeTastingNote(notes: TastingNotes | undefined, key: string, value: string): TastingNotes {
  const result = { ...notes }
  if (value === '') delete result[key]
  else result[key] = value
  return result
}

export function aromaOption(rows: ReturnType<typeof tastingRows>['aroma'], scores: TastingScores): EChartsOption {
  return {
    animation: false,
    polar: { radius: ['17%', '69%'] },
    angleAxis: { type:'category', data: rows.map(row => row.label), startAngle: 120, clockwise:true,
      axisTick:{show:false}, axisLine:{show:false}, axisLabel:{interval:0,hideOverlap:true,margin:6,fontSize:12} },
    radiusAxis: { type:'value', min:0, max:5, interval:1, axisTick:{show:false}, axisLine:{show:false},
      axisLabel:{show:false}, splitLine:{lineStyle:{color:'rgba(128,128,128,.32)'}} },
    series: [{ type:'bar', coordinateSystem:'polar', barWidth:'94%', itemStyle:{borderRadius:[2,2,6,6]},
      data:rows.map(row => ({name:row.label, value:scores[row.key] ?? '-', itemStyle:{color:row.color}})) }],
  }
}
