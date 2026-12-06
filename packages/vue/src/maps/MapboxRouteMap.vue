<script setup lang="ts">
import { computed } from 'vue'
import { openMapbox, type MapboxRouteOptions } from '../../../../src/components/maps/mapbox-engine'
import type { Coordinate, RouteMapStop, RouteEngineEvents } from '../../../../src/components/maps/route-model'
import RouteSurface from './RouteSurface.vue'
const props = defineProps<MapboxRouteOptions & { label: string; stops: readonly RouteMapStop[]; route?: readonly Coordinate[] }>()
const selectedId = defineModel<string | null>('selectedId', { default: null })
const emit = defineEmits<{ select: [id: string] }>()
const open = computed(() => {
  const options = { accessToken: props.accessToken, mapStyle: props.mapStyle, maxZoom: props.maxZoom }
  return (el: HTMLElement, events: RouteEngineEvents, signal: AbortSignal) => openMapbox(el, options, events, signal)
})
</script>
<template>
  <RouteSurface v-model:selected-id="selectedId" :label="label" :stops="stops" :route="route" :max-zoom="maxZoom ?? 19" :open="open" @select="emit('select', $event)" />
</template>
