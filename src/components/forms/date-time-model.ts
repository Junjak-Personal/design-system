export type DateTimeSheetLabels = {
  title: string
  closeLabel: string
  dateLabel: string
  timeLabel: string
  cancelLabel: string
  applyLabel: string
}

/** A sheet edits local calendar fields without applying a time-zone offset. */
export function splitLocalDateTime(value: string) {
  const [day = '', time = ''] = value.split('T')
  return { day, time }
}

/** Convert an instant to the minute-resolution wall time used by DateTimeSheet. */
export function instantToLocalDateTime(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, calendar: 'iso8601', numberingSystem: 'latn', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(instant)
  const field = (type: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === type)!.value
  return field('year').padStart(4, '0') + '-' + field('month') + '-' + field('day') + 'T' + field('hour') + ':' + field('minute')
}
