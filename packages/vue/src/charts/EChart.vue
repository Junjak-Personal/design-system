<script lang="ts">
import type { EChartsOption, EChartsType } from 'echarts'

export interface EChartProps {
  label: string
  option: EChartsOption
  onReady?: (chart: EChartsType) => void | (() => void)
}
</script>
<script setup lang="ts">
import { onMounted, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { init } from 'echarts'
import { chartTheme } from '../../../../src/lib/chart-theme'

const props = defineProps<EChartProps>()
const host = useTemplateRef('host')
let chart: EChartsType | undefined
let dispose: (() => void) | undefined
function apply() {
  chart?.setOption({ animation: false, ...props.option }, { notMerge: true })
}
watch(() => props.option, apply, { deep: true })
onMounted(() => {
  const el = host.value
  if (!el) return
  let disposeSubscriptions: void | (() => void)
  function resize() {
    if (!el?.clientWidth || !el.clientHeight) return
    if (chart) return chart.resize()
    chart = init(el, chartTheme(el), { renderer: 'svg' })
    apply()
    disposeSubscriptions = props.onReady?.(chart)
  }
  const size = new ResizeObserver(resize)
  size.observe(el)
  const refresh = () => chart?.setTheme(chartTheme(el), { silent: true })
  const theme = new MutationObserver(refresh)
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    theme.observe(node, { attributes: true, attributeFilter: ['class','style','data-appearance','data-jds-theme'] })
  }
  const media = matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', refresh)
  dispose = () => {
    size.disconnect()
    theme.disconnect()
    media.removeEventListener('change', refresh)
    disposeSubscriptions?.()
    chart?.dispose()
    chart = undefined
  }
  resize()
})
onBeforeUnmount(() => dispose?.())
</script>
<template>
  <div ref="host" role="img" :aria-label="label" class="h-72 w-full min-w-0 text-accent-foreground" />
</template>
