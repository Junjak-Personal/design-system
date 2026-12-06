<script setup lang="ts">
import { useId } from 'vue'
import { matrixPoints, moveMatrixFocus, pointLabel, type MatrixPickerOptions, type MatrixPoint } from '../../../../src/components/forms/matrix-model'
import styles from '../../../../src/components/forms/matrix-picker.module.css'
const props = defineProps<MatrixPickerOptions>()
const model = defineModel<MatrixPoint | null>({ required: true })
const id = useId()
function move(event: KeyboardEvent, index: number) {
  if (event.currentTarget instanceof HTMLInputElement) moveMatrixFocus(event, event.currentTarget, index)
}
</script>
<template>
  <fieldset :class="styles.picker" :disabled="disabled">
    <legend :class="styles.title">{{ label }}</legend>
    <div :class="styles.figure">
      <span :class="[styles.axis, styles.top]">{{ yAxis.high }}</span>
      <span :class="[styles.axis, styles.left]">{{ xAxis.low }}</span>
      <div :class="styles.grid">
        <input v-for="(point, i) in matrixPoints" :key="i" type="radio" :class="styles.cell" :name="name ?? id" :value="point.x + ',' + point.y"
          :aria-label="pointLabel(props, point)" :title="pointLabel(props, point)" :required="required" :checked="point.x === model?.x && point.y === model.y"
          :data-testid="'matrix-cell-select-' + i" @change="model = { ...point }" @keydown="move($event, i)">
      </div>
      <span :class="[styles.axis, styles.right]">{{ xAxis.high }}</span>
      <span :class="[styles.axis, styles.bottom]">{{ yAxis.low }}</span>
    </div>
    <output :class="styles.summary">{{ model && pointLabel(props, model) }}</output>
    <ul v-if="quadrants" :class="styles.key"><li v-for="(text, i) in [quadrants.topLeft, quadrants.topRight, quadrants.bottomLeft, quadrants.bottomRight]" :key="i">{{ text }}</li></ul>
  </fieldset>
</template>
