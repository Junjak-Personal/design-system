import { Icon } from '@iconify/react'
import removeIcon from '@iconify-icons/material-symbols/close-rounded'
import { BeerHopProfile, WhiskyTastingTimeline } from './components/charts/beverage-profiles'
import type { WhiskyStageNotes } from './components/charts/tasting-signatures'
import { aromaOption, changeIntensity, changeTastingNote, addTastingAttribute, removeTastingAttribute, visibleTastingRows, tastingCopy, tastingRows, tastingScale, type TastingExtraAttribute, type TastingNotes, type TastingProfileProps, type TastingScores } from './components/charts/tasting-profile'
import styles from './components/charts/tasting-profile.module.css'
import { MatrixPicker } from './components/forms/matrix-picker'
import { recordedTaste, sakeMatrixOptions, tastePosition, type SakeTastePoint } from './components/forms/sake-matrix'
import { useLocale } from './locale'

import { useEffect, useEffectEvent, useMemo, useRef, useState, type ComponentProps } from 'react'
import { init, type EChartsOption, type EChartsType } from 'echarts'
import { cn } from './lib/utils'

export type EChartProps = Pick<ComponentProps<'div'>, 'className' | 'id' | 'style' | 'aria-describedby'> & {
  label: string
  option: EChartsOption
  'data-testid'?: string
  /** Called after initialization. Return a cleanup function for event subscriptions. */
  onReady?: (chart: EChartsType) => void | (() => void)
}

import { chartTheme } from './lib/chart-theme'

export function EChart({ label, option, className, onReady, ...props }: EChartProps) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<EChartsType | null>(null)
  const applied = useRef<EChartsOption | null>(null)
  const applyOption = useEffectEvent(() => {
    if (chart.current && applied.current !== option) {
      chart.current.setOption({ animation: false, ...option }, { notMerge: true })
      applied.current = option
    }
  })
  const ready = useEffectEvent((instance: EChartsType) => onReady?.(instance))

  useEffect(() => {
    const node = host.current
    if (!node) return
    let cleanup: void | (() => void)
    function resize() {
      if (!node || !node.clientWidth || !node.clientHeight) return
      if (chart.current) { chart.current.resize(); return }
      chart.current = init(node, chartTheme(node), { renderer: 'svg' })
      applyOption()
      cleanup = ready(chart.current)
    }
    resize()
    const size = new ResizeObserver(resize)
    size.observe(node)
    const refreshTheme = () => { chart.current?.setTheme(chartTheme(node), { silent: true }) }
    const theme = new MutationObserver(refreshTheme)
    for (let parent: HTMLElement | null = node; parent; parent = parent.parentElement) {
      if (parent === document.documentElement || parent.classList.contains('ds-theme')) {
        theme.observe(parent, { attributes: true, attributeFilter: ['class', 'data-appearance', 'style'] })
      }
    }
    const media = matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', refreshTheme)
    return () => {
      media.removeEventListener('change', refreshTheme)
      theme.disconnect()
      size.disconnect()
      cleanup?.()
      chart.current?.dispose()
      chart.current = null
      applied.current = null
    }
  }, [])
  useEffect(() => { applyOption() }, [option])
  return <div {...props} ref={host} role="img" aria-label={label} className={cn('h-72 w-full min-w-0 text-accent-foreground', className)} />
}

export { BeerHopProfile, WhiskyTastingTimeline }
export type { WhiskyStageNotes } from './components/charts/tasting-signatures'
export type { SakeTastePoint } from './components/forms/sake-matrix'
export type { TastingAttribute, TastingExtraAttribute, TastingBeverage, TastingIntensity, TastingNotes, TastingProfileProps, TastingScores } from './components/charts/tasting-profile'
export function TastingProfileChart({ beverage, label, scores, notes, attributes, sakePoint, expandPalateDetails, whiskyStageNotes, onWhiskyStageNotesChange, onSakePointChange, onAttributesChange, onScoresChange, onNotesChange }: TastingProfileProps & {
  onWhiskyStageNotesChange?: (notes: WhiskyStageNotes) => void
  onSakePointChange?: (point: SakeTastePoint | null) => void
  onAttributesChange?: (attributes: TastingExtraAttribute[]) => void
  onScoresChange?: (scores: TastingScores) => void
  onNotesChange?: (notes: TastingNotes) => void
}) {
  const locale = useLocale()
  const text = tastingCopy[locale]
  const taste = recordedTaste(sakePoint)
  const isSake = beverage === 'sake'
  const editingRows = Boolean(onScoresChange || onNotesChange || onAttributesChange)
  const PalateDetails = isSake ? 'details' : 'div'
  const allRows = useMemo(() => tastingRows(beverage, locale, attributes), [beverage, locale, attributes])
  const rows = useMemo(() => visibleTastingRows(allRows, attributes), [allRows, attributes])
  const option = useMemo(() => aromaOption(rows.aroma, scores), [rows, scores])
  const [group, setGroup] = useState<TastingExtraAttribute['group']>('aroma')
  const [name, setName] = useState('')
  const next = addTastingAttribute(allRows, attributes, group, name)
  function addAttribute() {
    if (!next || !onAttributesChange) return
    onAttributesChange(next)
    setName('')
  }
  function note(key: string, name: string) {
    if (onNotesChange) return <input type="text" aria-label={name + ' · ' + text.note} placeholder={text.note} className={styles.noteInput}
      data-testid={'tasting-' + key + '-note'} value={notes?.[key] ?? ''} onChange={event => onNotesChange(changeTastingNote(notes, key, event.currentTarget.value))} />
    return notes?.[key] && <small className={styles.note}>{notes[key]}</small>
  }
  function score(key: string, name: string) {
    return onScoresChange ? <select aria-label={name} className={styles.input} value={scores[key] ?? ''}
      data-testid={'tasting-' + key + '-score'} onChange={event => onScoresChange(changeIntensity(scores, key, event.currentTarget.value))}>
      <option value="">{text.unrated}</option>{tastingScale.map(n => <option value={n} key={n}>{n} / 5</option>)}
    </select> : <span className={styles.value}>{scores[key] === undefined ? text.unrated : scores[key] + ' / 5'}</span>
  }
  function rowActions(row: TastingExtraAttribute) {
    return <span className={styles.rowActions}>
      {score(row.key, row.label)}
      {onAttributesChange && <button type="button" className={styles.remove} aria-label={text.remove(row.label)}
        title={text.remove(row.label)} data-testid={'tasting-' + row.key + '-remove'}
        onClick={() => onAttributesChange(removeTastingAttribute(attributes, row))}><Icon icon={removeIcon} aria-hidden="true" /></button>}
    </span>
  }
  return <figure className={styles.panel}>
    <figcaption className={styles.head}><strong className={styles.title}>{label}</strong><span className={styles.scale}>{text.scale}</span></figcaption>
    {beverage === 'beer' && <BeerHopProfile scores={scores} onScoresChange={onScoresChange} />}
    {beverage === 'whisky' && <WhiskyTastingTimeline value={whiskyStageNotes} onValueChange={onWhiskyStageNotesChange} />}
    {isSake && <div className={styles.matrix}>
      <MatrixPicker {...sakeMatrixOptions(locale)} value={taste} disabled={!onSakePointChange}
        onValueChange={point => onSakePointChange?.(tastePosition(point))} />
      {!taste && <p className={styles.empty}>{text.unrated}</p>}
      {taste && onSakePointChange && <button className={styles.add} type="button" data-testid="tasting-position-clear"
        onClick={() => onSakePointChange(null)}>{text.clear}</button>}
    </div>}
    <h3 className={styles.sectionTitle}>{text.aroma}</h3>
    <div className={styles.aroma}>
      <div className={styles.plot}>{rows.aroma.length > 0 && <EChart label={label + ' · ' + text.aroma} option={option} />}
        {rows.aroma.every(row => scores[row.key] === undefined) && <p className={styles.empty}>{text.empty}</p>}</div>
      <ul className={styles.list}>{rows.aroma.map(row => <li key={row.key} className={styles.row}>
        <span className={styles.attribute}><i aria-hidden="true" className={styles.dot} style={{background:row.color}} />{row.label}
          {note(row.key, row.label)}</span>{rowActions({...row, group:'aroma'})}
      </li>)}</ul>
    </div>
    <section className={styles.palate}><h3 className={styles.sectionTitle}>{text.palate}</h3>
      <PalateDetails open={isSake && (expandPalateDetails || editingRows || !taste) || undefined}>
        {isSake && <summary className={styles.detailsTitle} data-testid="tasting-details-toggle">{text.details}</summary>}
        {rows.palate.length === 0 && <p className={styles.empty}>{text.noPalate}</p>}
        <ul className={styles.list}>{rows.palate.map(row => <li key={row.key} className={styles.row}>
        <span className={styles.attribute}>{row.label}{note(row.key, row.label)}</span>
        {!editingRows && <span className={styles.track} aria-hidden="true"><i className={styles.fill} style={{width:(scores[row.key] ?? 0) * 20 + '%'}} /></span>}
        {rowActions({...row, group:'palate'})}</li>)}</ul>
      </PalateDetails>
    </section>
    {onAttributesChange && <div className={styles.addRow}>
      <select className={styles.input} aria-label={text.group} data-testid="tasting-attribute-group" value={group}
        onChange={event => setGroup(event.currentTarget.value === 'aroma' ? 'aroma' : 'palate')}>
        <option value="aroma">{text.aroma}</option><option value="palate">{text.palate}</option>
      </select>
      <input className={styles.input} aria-label={text.name} placeholder={text.name} data-testid="tasting-attribute-name" value={name}
        onChange={event => setName(event.currentTarget.value)} onKeyDown={event => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.nativeEvent.keyCode !== 229) {
            event.preventDefault()
            addAttribute()
          }
        }} />
      <button className={styles.add} type="button" disabled={!next} data-testid="tasting-attribute-add" onClick={addAttribute}>{text.add}</button>
      {name.trim() && !next && <small role="status" className={styles.note}>{text.duplicate}</small>}
    </div>}
  </figure>
}
