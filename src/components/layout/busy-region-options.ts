export interface BusyRegionOptions {
  busy: boolean
  label: string
  mode?: 'indicator' | 'blocking' | 'silent'
  preserveHeight?: boolean
}

// Hold the last idle height when the consumer temporarily clears its content.
export function rememberRegionHeight(region: HTMLElement) {
  function measure() {
    if (region.dataset.holdHeight !== 'true') {
      region.style.setProperty('--busy-region-height', region.offsetHeight + 'px')
    }
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(region)
  return () => observer.disconnect()
}
