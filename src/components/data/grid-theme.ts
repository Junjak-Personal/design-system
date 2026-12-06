import type { TYPES } from '@visactor/vtable'

export function readTheme(host: HTMLElement): TYPES.ITableThemeDefine {
  const surface = getComputedStyle(host)
  const swatch = document.createElement('span')
  swatch.hidden = true
  host.append(swatch)
  function color(value: string) {
    swatch.style.color = value
    return getComputedStyle(swatch).color
  }
  const header = color('var(--secondary)')
  const accent = color('var(--accent-foreground)')
  const tint = color('color-mix(in srgb, var(--primary) 14%, var(--card))')
  const border = color('var(--border)')
  const grip = color('var(--border-strong)')
  swatch.remove()
  return {
    underlayBackgroundColor: surface.backgroundColor,
    defaultStyle: { fontFamily: surface.fontFamily, fontSize: 14, color: surface.color, bgColor: surface.backgroundColor,
      padding: [0, 12], borderColor: border, borderLineWidth: [0, 0, 1, 0] },
    headerStyle: { fontSize: 13, fontWeight: 600, color: surface.color, bgColor: header, hover: { cellBgColor: tint } },
    bodyStyle: { hover: { cellBgColor: header, inlineRowBgColor: header }, select: { cellBgColor: tint, inlineRowBgColor: tint } },
    selectionStyle: { cellBorderColor: accent, cellBorderLineWidth: 1, cellBgColor: tint, selectionFillMode: 'replace' },
    functionalIconsStyle: { sort_color: accent, sort_color_2: grip },
    scrollStyle: { scrollRailColor: header, scrollSliderColor: grip, width: 6, visible: 'scrolling' },
    frameStyle: { borderLineWidth: 0 },
  }
}
