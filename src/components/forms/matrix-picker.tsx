import { useId } from 'react'
import { matrixPoints, moveMatrixFocus, pointLabel, type MatrixPickerOptions, type MatrixPoint } from './matrix-model'
import styles from './matrix-picker.module.css'

export type { MatrixAxis, MatrixLevel, MatrixPickerOptions, MatrixPoint, MatrixQuadrants } from './matrix-model'
export function MatrixPicker({ value, onValueChange, ...options }: MatrixPickerOptions & {
  value: MatrixPoint | null
  onValueChange: (point: MatrixPoint) => void
}) {
  const id = useId()
  const { label, xAxis, yAxis, quadrants, name = id } = options
  return <fieldset className={styles.picker} disabled={options.disabled}>
    <legend className={styles.title}>{label}</legend>
    <div className={styles.figure}>
      <span className={styles.axis + ' ' + styles.top}>{yAxis.high}</span>
      <span className={styles.axis + ' ' + styles.left}>{xAxis.low}</span>
      <div className={styles.grid}>{matrixPoints.map((point, index) =>
        <input key={index} type="radio" className={styles.cell} name={name} value={point.x + ',' + point.y}
          aria-label={pointLabel(options, point)} title={pointLabel(options, point)} required={options.required}
          checked={point.x === value?.x && point.y === value.y} data-testid={`matrix-cell-select-${index}`}
          onChange={() => onValueChange({ ...point })}
          onKeyDown={event => moveMatrixFocus(event.nativeEvent, event.currentTarget, index)} />
      )}</div>
      <span className={styles.axis + ' ' + styles.right}>{xAxis.high}</span>
      <span className={styles.axis + ' ' + styles.bottom}>{yAxis.low}</span>
    </div>
    <output className={styles.summary}>{value && pointLabel(options, value)}</output>
    {quadrants && <ul className={styles.key}>{[quadrants.topLeft, quadrants.topRight, quadrants.bottomLeft, quadrants.bottomRight].map((text, i) => <li key={i}>{text}</li>)}</ul>}
  </fieldset>
}
