<script setup lang="ts">
import { computed, useId } from 'vue'
import { formatStorageBytes, type StorageMeterProps, type StorageMeterTone } from './types'

const props = withDefaults(defineProps<StorageMeterProps>(), {
  format: 'bytes',
  warningThreshold: 0.8,
  dangerThreshold: 0.95,
  showPercentage: true,
  showValues: true,
  testPrefix: 'storage-meter',
})

const labelId = useId()

const safeUsed = computed(() => (Number.isFinite(props.used) && props.used > 0 ? props.used : 0))
const safeQuota = computed(() => (Number.isFinite(props.quota) && props.quota > 0 ? props.quota : 0))

const ratio = computed(() => (safeQuota.value > 0 ? safeUsed.value / safeQuota.value : 0))

const percent = computed(() => {
  if (safeQuota.value <= 0) return 0
  return Math.min(100, Math.max(0, Math.round(ratio.value * 1000) / 10))
})

const tone = computed<StorageMeterTone>(() => {
  if (ratio.value >= props.dangerThreshold) return 'danger'
  if (ratio.value >= props.warningThreshold) return 'warning'
  return 'normal'
})

function formatValue(value: number): string {
  if (typeof props.format === 'function') {
    return props.format(value)
  }
  if (props.format === 'bytes') {
    return formatStorageBytes(value)
  }
  const formatted = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)
  return props.unit ? `${formatted} ${props.unit}` : formatted
}

const formattedUsed = computed(() => formatValue(safeUsed.value))
const formattedQuota = computed(() => formatValue(safeQuota.value))
const valueSummary = computed(() => `${formattedUsed.value} / ${formattedQuota.value}`)
const valueText = computed(() => `${valueSummary.value} (${percent.value}%)`)
</script>

<template>
  <div
    data-slot="storage-meter"
    :data-status="tone"
    :data-testid="testPrefix"
    class="jds-storage-meter"
  >
    <div v-if="label || showValues || showPercentage || $slots.meta" class="jds-storage-header">
      <div class="jds-storage-leading">
        <span v-if="label" :id="labelId" class="jds-storage-label">{{ label }}</span>
        <span
          v-if="showValues"
          class="jds-storage-values"
          :data-testid="`${testPrefix}-values`"
        >{{ valueSummary }}</span>
      </div>

      <div class="jds-storage-trailing">
        <slot name="meta" :percent="percent" :tone="tone" :used="formattedUsed" :quota="formattedQuota">
          <span
            v-if="showPercentage"
            class="jds-storage-pct"
            :class="`is-${tone}`"
            :data-testid="`${testPrefix}-percent`"
          >{{ percent }}%</span>
        </slot>
      </div>
    </div>

    <div
      class="jds-storage-track"
      role="progressbar"
      :aria-valuenow="percent"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuetext="valueText"
      :aria-labelledby="label ? labelId : undefined"
      :aria-label="!label ? (ariaLabel || 'Storage usage') : undefined"
      :data-status="tone"
      :data-testid="`${testPrefix}-bar`"
    >
      <div
        class="jds-storage-fill"
        :class="`is-${tone}`"
        :style="{ inlineSize: `${percent}%` }"
      />
    </div>

    <p v-if="description || $slots.description" class="jds-storage-desc">
      <slot name="description">{{ description }}</slot>
    </p>
  </div>
</template>

<style scoped>
.jds-storage-meter {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-inline-size: 0;
}

.jds-storage-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.375rem 0.75rem;
}

.jds-storage-leading {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.25rem 0.625rem;
  min-inline-size: 0;
}

.jds-storage-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--foreground);
}

.jds-storage-values {
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground);
}

.jds-storage-trailing {
  display: inline-flex;
  align-items: center;
  flex: none;
}

.jds-storage-pct {
  font-size: 0.8125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground);
}

.jds-storage-pct.is-warning {
  color: var(--warning);
}

.jds-storage-pct.is-danger {
  color: var(--danger);
}

.jds-storage-track {
  box-sizing: border-box;
  inline-size: 100%;
  block-size: 0.5rem;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background: var(--secondary);
  overflow: clip;
}

.jds-storage-fill {
  block-size: 100%;
  border-radius: 9999px;
  background: var(--primary);
  transition: inline-size var(--ds-motion-fade) var(--ds-motion-ease-out);
}

.jds-storage-fill.is-warning {
  background: var(--warning-fill);
}

.jds-storage-fill.is-danger {
  background: var(--danger-fill);
}

.jds-storage-desc {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--muted-foreground);
}

@media (prefers-reduced-motion: reduce) {
  .jds-storage-fill {
    transition: none;
  }
}

@media (forced-colors: active) {
  .jds-storage-track {
    border-color: CanvasText;
  }

  .jds-storage-fill {
    background: Highlight;
  }
}
</style>
