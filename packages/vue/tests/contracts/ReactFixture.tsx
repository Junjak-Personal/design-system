import { useState } from 'react'
import { Button, DatePicker, DateTimeSheet, SegmentedControl, instantToLocalDateTime } from '../../../../dist/index.js'

export function ReactFixture() {
  const [category, setCategory] = useState<string | null>('food')
  const [choices, setChoices] = useState(0)
  const [commits, setCommits] = useState(0)
  const [openChanges, setOpenChanges] = useState(0)
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState('2025-07-19')
  const [value, setValue] = useState(() => instantToLocalDateTime(new Date('2025-07-18T15:05:00Z'), 'Asia/Seoul'))
  return <form onSubmit={e => { e.preventDefault(); throw new Error('Sheet submitted its parent form') }}>
    <SegmentedControl name="expense" label="Category" value={category}
      options={[{ value: 'food', label: 'Food', icon: '★' }, { value: 'transit', label: 'Transit', icon: '◆' }]}
      onValueChange={next => { setCategory(next); setChoices(count => count + 1) }} />
    <Button type="button" onClick={() => setCategory(null)}>Reset</Button>
    <output id="choices">{choices}</output>
    <DatePicker name="day" label="Day" value={date} onValueChange={setDate} />
    <Button type="button" onClick={() => setOpen(true)}>Edit</Button>
    <DateTimeSheet value={value} open={open} onOpenChange={next => { setOpen(next); setOpenChanges(count => count + 1) }}
      onValueChange={next => { setValue(next); setCommits(count => count + 1) }}
      title="Date and time" dateLabel="Date" timeLabel="Time" cancelLabel="Cancel" closeLabel="Close" applyLabel="Apply" />
    <Button type="button" onClick={() => setValue('2026-01-01T08:30')}>Load record</Button>
    <output id="committed">{value}</output><output id="commits">{commits}</output><output id="closes">{openChanges}</output>
  </form>
}
