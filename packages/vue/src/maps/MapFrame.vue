<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { mapLabels, valid, type MapFrameOptions } from '../../../../src/components/maps/route-model'
import styles from '../../../../src/components/maps/route-map.module.css'
import Button from '../ui/Button.vue'
import Spinner from '../ui/Spinner.vue'
import { useLocale } from '../ui/theme'

const props = defineProps<MapFrameOptions & { onRetry?: () => void }>()
const locale = useLocale()
const text = computed(() => mapLabels[locale.value])
const locations = computed(() => props.stops?.filter(valid) ?? [])
const canvas = useTemplateRef('canvas')
defineExpose({ canvas })
</script>

<template>
  <section :aria-label="label" :class="styles.frame">
    <div ref="canvas" :class="styles.canvas" :inert="status !== 'ready'" />
    <div v-if="status === 'loading'" :class="styles.loading" role="status"><Spinner />{{ text.loading }}</div>
    <div v-else-if="status === 'failed'" :class="styles.frameFallback">
      <p role="alert">{{ text.failed }}</p>
      <ol v-if="locations.length" :aria-label="text.list">
        <li v-for="stop in locations" :key="stop.id">{{ stop.label }} <small>{{ stop.latitude }}, {{ stop.longitude }}</small></li>
      </ol>
      <p v-else>{{ text.empty }}</p>
      <Button v-if="onRetry" variant="outline" data-testid="map-frame-load-retry" @click="onRetry">{{ text.retry }}</Button>
    </div>
    <slot v-else />
  </section>
</template>
