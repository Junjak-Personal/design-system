import { describe, expect, test } from 'vite-plus/test'
import { addTastingAttribute, removeTastingAttribute, visibleTastingRows, aromaOption, changeIntensity, changeTastingNote, newTastingAttribute, tastingRows, type TastingScores } from './tasting-profile'

describe('tasting profiles', () => {
  test('shares floral across drinks and uses drink-specific sensory axes', () => {
    for (const drink of ['beer','whisky','sake'] as const) {
      const rows = tastingRows(drink, 'ko')
      expect(rows.aroma.map(row => row.key)).toContain('floral')
    }
    const beer = tastingRows('beer','en')
    expect(beer.aroma.map(row => row.key)).toEqual(expect.arrayContaining(['tropicalFruit', 'pine', 'banana', 'spice']))
    expect(beer.palate.map(row => row.key)).toEqual(['bitterness', 'sweetness', 'acidity', 'body', 'carbonation', 'dryFinish'])
    const whisky = tastingRows('whisky','en')
    expect(whisky.aroma.map(row => row.key)).toEqual(expect.arrayContaining(['oak', 'driedFruit', 'malt', 'caramel']))
    expect(whisky.palate.map(row => row.key)).toContain('oiliness')
    const sake = tastingRows('sake','ja')
    expect(sake.aroma.map(row => row.key)).toEqual(expect.arrayContaining(['banana', 'toast', 'driedFruit', 'caramel']))
    expect(sake.palate.map(row => row.key)).toEqual(expect.arrayContaining(['umami', 'bitterness']))
  })

  test('adds custom attributes alongside presets and keeps scores linked to stable keys', () => {
    const beer = tastingRows('beer','ko')
    const aroma = newTastingAttribute(beer, 'aroma', ' 유자 ')
    const palate = newTastingAttribute(beer, 'palate', '짠맛')
    if (!aroma || !palate) throw new Error('Expected custom attributes')
    const rows = tastingRows('beer', 'ko', [aroma, palate, aroma])
    expect(rows.aroma).toHaveLength(beer.aroma.length + 1)
    expect(rows.palate.at(-1)).toMatchObject({key:palate.key, label:'짠맛'})
    expect(newTastingAttribute(rows, 'aroma', '유자')).toBeUndefined()
    expect(newTastingAttribute(rows, 'aroma', '  ')).toBeUndefined()
    const scores = changeIntensity({}, aroma.key, '4')
    expect(changeTastingNote({}, palate.key, '소금 기운')).toEqual({[palate.key]:'소금 기운'})
    const localized = tastingRows('beer', 'en', [aroma, palate])
    expect(aromaOption(localized.aroma, scores).series).toMatchObject([{
      data:expect.arrayContaining([expect.objectContaining({name:'유자', value:4})]),
    }])
  })

  test('removes and restores preset and custom rows without reusing a hidden key', () => {
    const extras = [{group:'aroma', key:'custom-aroma-1', label:'Yuzu'}] as const
    const removed = removeTastingAttribute(extras, extras[0])
    const hidden = removeTastingAttribute(removed, {group:'palate', key:'body', label:'Body'})
    const rows = tastingRows('beer', 'ko', hidden)
    expect(visibleTastingRows(rows, hidden).aroma.map(row => row.key)).not.toContain('custom-aroma-1')
    expect(visibleTastingRows(rows, hidden).palate.map(row => row.key)).not.toContain('body')
    expect(addTastingAttribute(rows, hidden, 'aroma', 'Plum')?.at(-1)?.key).toBe('custom-aroma-2')
    const restored = addTastingAttribute(rows, hidden, 'aroma', ' yuzu ')
    expect(visibleTastingRows(rows, restored).aroma.at(-1)).toMatchObject({key:'custom-aroma-1'})
    expect(visibleTastingRows(rows, addTastingAttribute(rows, restored, 'palate', '바디')).palate.map(row => row.key)).toContain('body')
  })

  test('preserves unrecorded, zero, and unrelated scores when editing', () => {
    const starting: TastingScores = { citrus: 3 }
    const rated = changeIntensity(starting, 'floral', '0')
    const cleared = changeIntensity(rated, 'floral', '')
    expect(rated).toEqual({ floral:0, citrus:3 })
    expect(cleared).toEqual(starting)
    expect(changeIntensity(rated, 'floral', '7')).toBe(rated)
    const rows = tastingRows('beer','en').aroma
    for (const [scores,floral] of [[rated,0],[cleared,'-']] as const) {
      expect(aromaOption(rows,scores).series).toMatchObject([{ data:[{value:floral},{value:3},...Array.from({length:rows.length - 2},()=>({value:'-'}))] }])
    }
    const notes = changeTastingNote({ oak:'Cedar' }, 'floral', 'Jasmine')
    expect(changeTastingNote(notes,'floral','')).toEqual({oak:'Cedar'})
    expect(notes.floral).toBe('Jasmine')
  })
})
