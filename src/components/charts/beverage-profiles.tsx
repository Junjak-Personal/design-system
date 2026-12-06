import { useLocale } from '../../locale'
import { changeIntensity, tastingScale, type TastingScores } from './tasting-profile'
import { changeStage, hopGaugeArc, hopMeasures, signatureCopy, whiskyStages, type WhiskyStageNotes } from './tasting-signatures'
import styles from './tasting-profile.module.css'

export function BeerHopProfile({scores, onScoresChange}: {
  scores: TastingScores
  onScoresChange?: (scores: TastingScores) => void
}) {
  const text = signatureCopy[useLocale()]
  return <section className={styles.signature} aria-label={text.beer}>
    <h3 className={styles.sectionTitle}>{text.beer}</h3>
    <div className={styles.dials}>{hopMeasures.map(key => {
      const value = scores[key]
      return <div key={key} className={styles.dialCard} data-measure={key}>
        <div className={styles.dial} aria-hidden="true">
          <svg viewBox="0 0 120 65" focusable="false">
            <path d={hopGaugeArc} />
            {value !== undefined && value > 0 && <path className={styles.dialFill} d={hopGaugeArc}
              pathLength="5" strokeDasharray={value + ' 5'} />}
          </svg>
          <b>{value ?? '—'}<small> / 5</small></b>
        </div>
        <strong>{text[key]}</strong>
        {onScoresChange ? <select aria-label={text[key]} data-testid={'beer-' + key + '-score'} className={styles.input}
          value={value ?? ''} onChange={e => onScoresChange(changeIntensity(scores, key, e.currentTarget.value))}>
          <option value="">{text.missing}</option>{tastingScale.map(n => <option key={n} value={n}>{n} / 5</option>)}
        </select> : <span className={styles.srOnly}>{value === undefined ? text.missing : value + ' / 5'}</span>}
      </div>
    })}</div>
  </section>
}

export function WhiskyTastingTimeline({value = {}, onValueChange}: {
  value?: WhiskyStageNotes
  onValueChange?: (value: WhiskyStageNotes) => void
}) {
  const text = signatureCopy[useLocale()]
  return <section className={styles.signature} aria-label={text.whisky}>
    <h3 className={styles.sectionTitle}>{text.whisky}</h3>
    <ol className={styles.stages}>{whiskyStages.map(stage => <li key={stage}>
      <strong>{text[stage]}</strong>
      {onValueChange ? <textarea aria-label={text[stage]} rows={2} className={styles.noteInput}
        data-testid={'whisky-' + stage + '-note'} value={value[stage] ?? ''}
        onChange={e => onValueChange(changeStage(value, stage, e.currentTarget.value))} />
        : <p>{value[stage] || text.missing}</p>}
    </li>)}</ol>
  </section>
}
