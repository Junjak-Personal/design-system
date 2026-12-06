<script lang="ts">
import type { Coordinate, RouteMapStop, RouteEngineEvents } from '../../../../src/components/maps/route-model'
export type RouteMapTiles = { url: string; attribution: string; maxZoom?: number }
export type RouteMapProps = { label: string; stops: readonly RouteMapStop[]; route?: readonly Coordinate[]; tiles?: RouteMapTiles }
</script>
<script setup lang="ts">
import { computed } from 'vue'
import { openLeaflet } from './leaflet-engine'
import RouteSurface from './RouteSurface.vue'
const props = defineProps<RouteMapProps>()
const selectedId = defineModel<string | null>('selectedId', { default: null })
const emit = defineEmits<{ select: [id: string] }>()
const maxZoom = computed(() => props.tiles?.maxZoom ?? 19)
const open = computed(() => {
  const url = props.tiles?.url ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
  const max = maxZoom.value
  return (el: HTMLElement, events: RouteEngineEvents, signal: AbortSignal) => openLeaflet(el, url, max, events, signal)
})
</script>
<template>
  <RouteSurface v-model:selected-id="selectedId" :label="label" :stops="stops" :route="route" :max-zoom="maxZoom" :open="open" @select="emit('select', $event)">
    <template #attribution><slot name="attribution">
      <template v-if="tiles">{{ tiles.attribution }}</template>
      <a v-else href="https://www.openstreetmap.org/copyright" rel="noreferrer" target="_blank">© OpenStreetMap contributors</a>
    </slot></template>
  </RouteSurface>
</template>
