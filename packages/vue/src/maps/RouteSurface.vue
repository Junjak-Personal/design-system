<script setup lang="ts">
import { computed, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../ui/theme'
import { geometryKey, mapLabels, routeGeometry, type Coordinate, type RouteControls,
  type RouteEngineEvents, type RouteMapStop, type RouteStatus } from '../../../../src/components/maps/route-model'
import styles from '../../../../src/components/maps/route-map.module.css'

const props = defineProps<{
  label: string
  stops: readonly RouteMapStop[]
  route?: readonly Coordinate[]
  maxZoom: number
  open: (host: HTMLElement, events: RouteEngineEvents, signal: AbortSignal) => Promise<RouteControls | undefined>
}>()
const selectedId = defineModel<string | null>('selectedId', { default: null })
const emit = defineEmits<{ select: [id: string] }>()
const locale = useLocale()
const text = computed(() => mapLabels[locale.value])
const geometry = computed(() => routeGeometry(props.stops, props.route))
const host = useTemplateRef('host')
const engine = shallowRef<RouteControls>()
const status = ref<RouteStatus>('loading')
const attempt = ref(0)
const zoom = ref(1)
function choose(id: string) { selectedId.value = id; emit('select', id) }
watch([host, () => props.open, attempt], ([node, open], _, cleanup) => {
  if (!node) return
  const abort = new AbortController()
  engine.value = undefined
  status.value = 'loading'
  cleanup(() => { abort.abort(); engine.value?.remove(); engine.value = undefined })
  void open(node, {
    choose, status: value => { if (!abort.signal.aborted) status.value = value },
    zoom: value => { if (!abort.signal.aborted) zoom.value = value },
  }, abort.signal).then(instance => {
    if (abort.signal.aborted) { instance?.remove(); return }
    engine.value = instance
    instance?.update(geometry.value)
    instance?.select(selectedId.value)
  }).catch(() => { if (!abort.signal.aborted) status.value = 'failed' })
}, { flush: 'post' })
watch(() => geometryKey(geometry.value), () => { engine.value?.update(geometry.value); engine.value?.select(selectedId.value) })
watch(selectedId, value => engine.value?.select(value))
</script>
<template>
  <section :aria-label="label">
    <p v-if="!geometry.points.length" role="status" class="rounded-lg border bg-card p-5 text-sm">{{ text.empty }}</p>
    <div v-else class="overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div :class="styles.frame">
        <div ref="host" :class="styles.canvas" role="region" :aria-label="label" :inert="status === 'failed'" />
        <template v-if="status !== 'failed'">
          <div :class="styles.tools">
            <button type="button" class="rounded-md border px-2 py-1" :disabled="!engine" data-testid="route-map-bounds-fit" @click="engine?.fit()">{{ text.fit }}</button>
            <button type="button" class="rounded-md border px-2" :disabled="!engine || zoom >= maxZoom" :aria-label="text.zoomIn" data-testid="route-map-zoom-in" @click="engine?.zoomBy(1)">+</button>
            <button type="button" class="rounded-md border px-2" :disabled="!engine || zoom <= 1" :aria-label="text.zoomOut" data-testid="route-map-zoom-out" @click="engine?.zoomBy(-1)">−</button>
          </div>
          <div v-if="$slots.attribution" :class="styles.credit"><slot name="attribution" /></div>
        </template>
        <div v-if="status === 'loading'" role="status" :class="styles.loading">{{ text.loading }}</div>
        <div v-if="status === 'failed'" :class="styles.fallback"><p role="alert">{{ text.failed }}</p>
          <button type="button" class="rounded-md border px-3 py-1" data-testid="route-map-tiles-retry" @click="attempt++">{{ text.retry }}</button>
        </div>
      </div>
      <ol :aria-label="text.list" class="divide-y border-t">
        <li v-for="(point, i) in geometry.points" :key="point.id">
          <button type="button" :aria-pressed="selectedId === point.id" :class="styles.stop" :data-testid="'route-map-stop-select-' + i" @click="choose(point.id)">
            <span :class="styles.number">{{ i + 1 }}</span>
            <img v-if="point.thumbnail" :src="point.thumbnail" alt="" loading="lazy" class="size-10 rounded-md object-cover">
            <span class="min-w-0 flex-1 font-medium">{{ point.label }}</span>
            <span class="text-xs tabular-nums">{{ point.latitude.toFixed(4) }}, {{ point.longitude.toFixed(4) }}</span>
          </button>
        </li>
      </ol>
    </div>
  </section>
</template>
