import { useId, useState } from 'react'
import { Icon } from '@iconify/react'
import eye from '@iconify-icons/material-symbols/visibility-outline'
import eyeOff from '@iconify-icons/material-symbols/visibility-off-outline'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { copy } from '../../patterns/app/copy'
import { SegmentedControl } from '../forms/choices'
import { Button } from './button'
import { Tooltip, type TooltipProps } from './tooltip'

const labels = {
  ko: { meaning: '나뭇잎 사이로 비치는 햇살', placement: '툴팁 위치', top: '위', right: '오른쪽', bottom: '아래', left: '왼쪽' },
  en: { meaning: 'Sunlight filtering through leaves', placement: 'Tooltip position', top: 'Top', right: 'Right', bottom: 'Bottom', left: 'Left' },
  ja: { meaning: '木々の葉の間から差す光', placement: 'ツールチップの位置', top: '上', right: '右', bottom: '下', left: '左' },
}
const sides = ['top', 'right', 'bottom', 'left'] as const

type ExampleArgs = Omit<TooltipProps, 'children' | 'content'> & { content?: string }

function ReadingExample({ content, ...props }: ExampleArgs) {
  const [revealed, setRevealed] = useState(false)
  const detailsId = useId()
  const locale = useLocale()
  const label = revealed ? copy[locale].hide : copy[locale].show

  return (
    <div className="w-64 rounded-lg border bg-card px-4 py-3 text-foreground">
      <div className="flex items-center justify-between gap-4">
        <span lang="ja" className="text-lg font-semibold">木漏れ日</span>
        <Tooltip {...props} content={content || label}>
          <Button variant="ghost" size="icon-sm" aria-label={label} aria-expanded={revealed}
            aria-controls={detailsId} data-testid="tooltip-reading-toggle" onClick={() => setRevealed(!revealed)}>
            <Icon icon={revealed ? eyeOff : eye} aria-hidden="true" />
          </Button>
        </Tooltip>
      </div>
      <div id={detailsId} hidden={!revealed} className="mt-2 text-sm text-muted-foreground">
        <span lang="ja">こもれび</span> · {labels[locale].meaning}
      </div>
    </div>
  )
}

const meta = {
  title: 'UI/Overlay/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: { side: 'top', align: 'center', delayDuration: 350 },
  argTypes: {
    children: { control: false },
    content: { control: 'text' },
    side: { control: 'select', options: sides },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    delayDuration: { control: { type: 'number', min: 0, step: 50 } },
  },
} satisfies Meta<typeof Tooltip>
export default meta
type Story = StoryObj<ExampleArgs>

export const Default: Story = {
  name: '기본',
  render: args => <ReadingExample {...args} />,
  parameters: { docs: { source: { code: `<Tooltip content={showReadingLabel} side="top">
  <Button variant="ghost" size="icon-sm" aria-label={showReadingLabel}
    aria-expanded={revealed} aria-controls={detailsId} onClick={toggleReading}>
    <Icon icon={revealed ? eyeOff : eye} aria-hidden="true" />
  </Button>
</Tooltip>` } } },
}

export const Placements: Story = {
  name: '위치',
  argTypes: { side: { control: false } },
  render: function PlacementExample(args) {
    const text = labels[useLocale()]
    const [side, setSide] = useState<NonNullable<TooltipProps['side']>>('top')
    return (
      <div className="grid justify-items-center gap-8 py-5">
        <SegmentedControl label={text.placement} name="tooltip-position" value={side} onValueChange={setSide}
          options={sides.map(value => ({ value, label: text[value] }))} />
        <ReadingExample {...args} side={side} />
      </div>
    )
  },
}
