<script setup lang="ts">
import { useTemplateRef, watchEffect } from 'vue'
import { rememberRegionHeight, type BusyRegionOptions } from '../../../../src/components/layout/busy-region-options'
import styles from '../../../../src/components/layout/layout.module.css'
import Spinner from '../ui/Spinner.vue'

const props = withDefaults(defineProps<BusyRegionOptions>(), { mode: 'indicator', preserveHeight: true })
const region = useTemplateRef('region')
watchEffect(cleanup => {
  if (region.value && !props.busy && props.preserveHeight) cleanup(rememberRegionHeight(region.value))
}, { flush: 'post' })
</script>

<template>
  <div ref="region" :class="styles.busyRegion" :data-hold-height="busy && preserveHeight">
    <div :aria-busy="busy" :inert="busy && mode === 'blocking'"><slot /></div>
    <div v-if="busy && mode !== 'silent'" :class="styles.busyOverlay" :data-mode="mode" aria-hidden="true">
      <span><Spinner />{{ mode === 'blocking' ? label : '' }}</span>
    </div>
    <span class="sr-only" role="status">{{ busy ? label : '' }}</span>
  </div>
</template>
