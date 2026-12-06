const levels = [1, 2, 3, 4, 5] as const
export type MatrixLevel = (typeof levels)[number]
export type MatrixPoint = { x: MatrixLevel; y: MatrixLevel }
export type MatrixAxis = { label: string; low: string; high: string }
export type MatrixQuadrants = { topLeft: string; topRight: string; bottomLeft: string; bottomRight: string }
export interface MatrixPickerOptions {
  label: string
  xAxis: MatrixAxis
  yAxis: MatrixAxis
  quadrants?: MatrixQuadrants
  formatPoint?: (point: MatrixPoint) => string
  name?: string
  disabled?: boolean
  required?: boolean
}

export const matrixPoints = [...levels].reverse().flatMap(y => levels.map(x => ({ x, y })))
export function pointLabel(options: MatrixPickerOptions, point: MatrixPoint) {
  return options.formatPoint?.(point) ?? `${options.xAxis.label} ${point.x} · ${options.yAxis.label} ${point.y}`
}

// Native radio arrows move in document order. Move vertically by a whole row instead.
export function moveMatrixFocus(event: KeyboardEvent, input: HTMLInputElement, index: number) {
  const col = index % levels.length
  const row = Math.floor(index / levels.length)
  let next = index
  switch (event.key) {
    case 'ArrowLeft': if (col > 0) next--; break
    case 'ArrowRight': if (col < levels.length - 1) next++; break
    case 'ArrowUp': if (row > 0) next -= levels.length; break
    case 'ArrowDown': if (row < levels.length - 1) next += levels.length; break
    default: return
  }
  event.preventDefault()
  const target = input.parentElement?.children[next]
  if (next !== index && target instanceof HTMLInputElement && !target.disabled) {
    target.focus()
    target.click()
  }
}
