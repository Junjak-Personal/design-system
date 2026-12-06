export const initialQuizSettings = {
  start: '09:00', daily: 20, reserve: 0, example: 30, level: 0, notify: false, follow: 0,
}
export type QuizPreferences = typeof initialQuizSettings

export const dayOptions = [10, 15, 20, 30, 50, 100].map(value => ({ value, label: String(value) }))
export const exampleOptions = Array.from({ length: 21 }, (_, step) => ({ value: step * 5, label: step * 5 + '%' }))
