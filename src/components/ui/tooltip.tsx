import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { Slot } from '@radix-ui/react-slot'
import { useState, type AriaAttributes, type ComponentProps, type ReactElement } from 'react'
import styles from './tooltip.module.css'

export type TooltipProps = Pick<TooltipPrimitive.TooltipContentProps, 'side' | 'align'> &
  Pick<TooltipPrimitive.TooltipProps, 'delayDuration'> & {
    children: ReactElement<Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'>>
    content: string
  }

// Slot composes the child's own description and ref. Drop only Radix's extra
// description when it would repeat the control's explicitly supplied name.
function TriggerControl({ repeatsName, 'aria-describedby': description, ...props }:
  ComponentProps<typeof Slot> & { repeatsName: boolean }) {
  return <Slot {...props} aria-describedby={repeatsName ? undefined : description} />
}

export function Tooltip({ children, content, side = 'top', align = 'center', delayDuration = 350 }: TooltipProps) {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null)
  // Keep the popup in the trigger's theme and inside any native top-layer boundary.
  const container = trigger?.closest<HTMLElement>('.ds-theme, dialog, [popover], :fullscreen')

  const repeatsName = !children.props['aria-labelledby'] && children.props['aria-label']?.trim() === content.trim()

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild ref={setTrigger}>
          <TriggerControl repeatsName={repeatsName}>{children}</TriggerControl>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={container}>
          <TooltipPrimitive.Content
            className={styles.content}
            data-slot="tooltip-content"
            side={side}
            align={align}
            sideOffset={5}
            collisionPadding={8}
          >
            {content}
            <TooltipPrimitive.Arrow className={styles.arrow} width={10} height={5} aria-hidden="true" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
