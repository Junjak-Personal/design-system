import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { MatrixPicker, type MatrixPoint } from './matrix-picker'

import { sakeMatrixOptions } from './sake-matrix'

function TastingProfile() {
  const [point, setPoint] = useState<MatrixPoint>({x:4, y:4})
  const options = sakeMatrixOptions(useLocale())
  return <div className="mx-auto max-w-lg rounded-xl border bg-card p-4 text-card-foreground sm:p-6">
    <MatrixPicker {...options} name="taste" value={point} onValueChange={setPoint} />
  </div>
}
export default { title: 'UI/Forms/Matrix Picker', component: MatrixPicker, parameters: {controls:{disable:true}} } satisfies Meta<typeof MatrixPicker>
export const SakePreference: StoryObj = { render: () => <TastingProfile /> }
