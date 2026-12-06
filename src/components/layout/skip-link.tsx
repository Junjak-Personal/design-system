import { useLocale } from '../../locale'

const labels = { ko: '본문으로 건너뛰기', en: 'Skip to main content', ja: '本文へ移動' }

/** The target must be focusable, e.g. <main tabIndex={-1}>. */
export function SkipLink({ targetId, label }: { targetId: string; label?: string }) {
  const locale = useLocale()
  return <a href={'#' + encodeURIComponent(targetId)} data-testid="layout-content-skip"
    className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-md focus:border focus:bg-card focus:px-4 focus:py-2 focus:font-medium focus:text-card-foreground"
    onClick={event => {
      const target = event.currentTarget.ownerDocument.getElementById(targetId)
      if (target && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault()
        target.focus()
      }
    }}>{label ?? labels[locale]}</a>
}
