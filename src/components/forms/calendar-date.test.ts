import { describe, expect, it } from 'vite-plus/test'
import { calendarDate, clampDate, localToday, monthGrid, moveDate, withinBounds } from './calendar-date'

describe('date picker calendar values', () => {
  it('validates Gregorian leap years and rejects rollover dates', () => {
    expect(calendarDate('2024-02-29')?.getUTCDate()).toBe(29)
    expect(calendarDate('1900-02-29')).toBeNull()
    expect(calendarDate('2024-04-31')).toBeNull()
    expect(calendarDate('0000-01-01')).toBeNull()
    expect(calendarDate('2024-2-1')).toBeNull()
  })
  it('keeps the selected day in its calendar month across leap years', () => {
    expect(moveDate('2024-01-31', 1, 'months')).toBe('2024-02-29')
    expect(moveDate('2024-02-29', 12, 'months')).toBe('2025-02-28')
    expect(moveDate('2024-02-29', 1, 'days')).toBe('2024-03-01')
    expect(moveDate('0001-01-01', -1, 'months')).toBe('0001-01-01')
    expect(moveDate('9999-12-31', 1, 'days')).toBe('9999-12-31')
  })
  it('aligns calendar cells to Sunday and includes every day once', () => {
    const cells = monthGrid('2024-02-29')
    expect(cells.length % 7).toBe(0)
    expect(cells.slice(0,5)).toEqual(['','','','','2024-02-01'])
    expect(cells.filter(Boolean)).toHaveLength(29)
    expect(new Set(cells.filter(Boolean)).size).toBe(29)
    expect(monthGrid('0001-01-01').filter(Boolean)[0]).toBe('0001-01-01')
  })
  it('treats both range boundaries as selectable and clamps keyboard movement', () => {
    const min = '2026-01-15', max = '2026-01-18'
    expect([min,max].every(day => withinBounds(day, min, max))).toBe(true)
    expect(withinBounds('2026-01-19',min,max)).toBe(false)
    expect(clampDate('2026-01-01',min,max)).toBe(min)
    expect(clampDate('2026-02-01',min,max)).toBe(max)
  })
  it('uses the local wall-clock date near midnight', () => {
    expect(localToday(new Date(2026, 8, 7, 0, 1))).toBe('2026-09-07')
    expect(localToday(new Date(2026, 8, 7, 23, 59))).toBe('2026-09-07')
  })
})
