import { useId, useState } from 'react'
import { Icon } from '@iconify/react'
import eye from '@iconify-icons/material-symbols/visibility-outline'
import eyeOff from '@iconify-icons/material-symbols/visibility-off-outline'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Tooltip } from '../../components/ui/tooltip'
import type { Locale } from '../../locale'
import { copy } from './copy'

import type { QuizChoice } from './quiz-types'

export type WordCardProps = QuizChoice & {
  locale: Locale
  showReading?: boolean
  showMeaning?: boolean
}

export function WordCard({ locale, term, reading, meaning, showReading = false, showMeaning = false }: WordCardProps) {
  const [revealed, setRevealed] = useState(false)
  const detailsId = useId()
  const labels = copy[locale]
  const toggleLabel = revealed ? labels.hide : labels.show

  return (
    <Card className="gap-0 rounded-xl border-secondary px-4 py-3 shadow-none">
      <div className="flex min-h-8 items-center justify-between gap-3">
        <span lang="ja" className="text-base font-semibold">{term}</span>
        {!(showReading && showMeaning) && (
          <Tooltip content={toggleLabel}>
            <Button type="button" variant="ghost" size="icon" className="size-8 rounded-lg border border-border"
              aria-expanded={revealed} aria-label={toggleLabel}
              aria-controls={detailsId} data-testid="word-card-detail-toggle"
              onClick={() => setRevealed(!revealed)}>
              <Icon icon={revealed ? eyeOff : eye} aria-hidden="true" />
            </Button>
          </Tooltip>
        )}
      </div>
      <div id={detailsId} hidden={!revealed && !showReading && !showMeaning} className="space-y-1 pt-1 ps-6">
        {(revealed || showReading) && <p lang="ja" className="text-xs text-muted-foreground">{reading}</p>}
        {(revealed || showMeaning) && <p lang={locale} className="text-sm text-foreground">{meaning}</p>}
      </div>
    </Card>
  )
}
