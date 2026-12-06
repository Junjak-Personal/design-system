export function chartTheme(host: HTMLElement) {
  const css = getComputedStyle(host)
  const dark = css.colorScheme === 'dark' || (css.colorScheme.includes('dark') && css.colorScheme.includes('light') && matchMedia('(prefers-color-scheme: dark)').matches)
  const ink = dark ? '#f5f5f5' : '#292d33'
  const line = dark ? '#515960' : '#c5cbd1'
  const axis = { axisLabel: { color: ink }, nameTextStyle: { color: ink }, axisLine: { lineStyle: { color: line } }, splitLine: { lineStyle: { color: line, opacity: 0.45 } } }
  return {
    darkMode: dark, backgroundColor: 'transparent',
    color: [css.color, ...(dark ? ['#73c5b0', '#e7ae72', '#cc9fde', '#e78f9b', '#99bb6a'] : ['#277c6d', '#a16025', '#855887', '#b74b62', '#658333'])],
    textStyle: { color: ink, fontFamily: css.fontFamily }, legend: { textStyle: { color: ink } },
    tooltip: { confine: true, renderMode: 'richText' },
    categoryAxis: axis, valueAxis: axis, timeAxis: axis, logAxis: axis,
    visualMap: { textStyle: { color: ink } }, radar: { axisName: { color: ink } },
    calendar: { dayLabel: { color: ink }, monthLabel: { color: ink }, yearLabel: { color: ink } },
  }
}
