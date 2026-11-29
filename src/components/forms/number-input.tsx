import { useRef, type ComponentProps } from 'react'
import { Icon } from '@iconify/react'
import add from '@iconify-icons/material-symbols/add'
import remove from '@iconify-icons/material-symbols/remove'
import { useLocale } from '../../locale'
import { Button } from '../ui/button'
import { TextField } from './fields'

const actions = {ko: ['줄이기','늘리기'], en: ['Decrease','Increase'], ja: ['減らす','増やす']} as const

export function NumberInput({ name, label, value, onValueChange, min, max, step = 1, disabled, readOnly, ...props }:
  Omit<ComponentProps<typeof TextField>, 'ref' | 'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue' | 'onChange'> &
  { name: string; value: string; onValueChange: (value: string) => void; min?: number; max?: number; step?: number }) {
  const input = useRef<HTMLInputElement>(null)
  const [decrease, increase] = actions[useLocale()]
  const fixed = disabled || readOnly
  function adjust(direction: 'up' | 'down') {
    if (!input.current) return
    if (direction === 'up') input.current.stepUp()
    else input.current.stepDown()
    onValueChange(input.current.value)
  }
  return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
    <TextField {...props} ref={input} type="number" name={name} label={label} value={value} min={min} max={max} step={step}
      disabled={disabled} readOnly={readOnly} onChange={event => onValueChange(event.currentTarget.value)} />
    <div className="mt-7 flex gap-1">
      <Button variant="outline" size="icon" className="size-11" aria-label={decrease + ' · ' + label}
        data-testid={'number-' + name + '-decrease'} disabled={fixed || (value !== '' && min !== undefined && Number(value) <= min)}
        onClick={() => adjust('down')}><Icon icon={remove} /></Button>
      <Button variant="outline" size="icon" className="size-11" aria-label={increase + ' · ' + label}
        data-testid={'number-' + name + '-increase'} disabled={fixed || (value !== '' && max !== undefined && Number(value) >= max)}
        onClick={() => adjust('up')}><Icon icon={add} /></Button>
    </div>
  </div>
}
