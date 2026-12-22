<script setup lang="ts">
import { computed, useId } from 'vue'
import { Icon } from '@iconify/vue'
import errorOutline from '@iconify-icons/material-symbols/error-outline'

export interface DangerZoneSectionProps {
  title: string
  description?: string
  headingLevel?: 2 | 3 | 4
  eyebrow?: string
  testPrefix?: string
}

const props = withDefaults(defineProps<DangerZoneSectionProps>(), {
  headingLevel: 2,
  testPrefix: 'danger-zone',
})

const headingId = useId()
const headingTag = computed(() => `h${props.headingLevel}`)
</script>

<template>
  <section
    data-slot="danger-zone-section"
    :aria-labelledby="headingId"
    :data-testid="testPrefix"
    class="jds-danger-zone"
  >
    <header class="jds-danger-head">
      <div class="jds-danger-head-copy">
        <p v-if="eyebrow" class="jds-danger-eyebrow">{{ eyebrow }}</p>
        <div class="jds-danger-title-row">
          <Icon :icon="errorOutline" class="jds-danger-icon" aria-hidden="true" />
          <component :is="headingTag" :id="headingId" class="jds-danger-title">
            {{ title }}
          </component>
        </div>
        <p v-if="description" class="jds-danger-desc">{{ description }}</p>
      </div>
      <div v-if="$slots['header-extra']" class="jds-danger-head-extra">
        <slot name="header-extra" />
      </div>
    </header>

    <div v-if="$slots.default" class="jds-danger-body">
      <slot />
    </div>

    <footer v-if="$slots.actions" class="jds-danger-actions" :data-testid="`${testPrefix}-actions`">
      <slot name="actions" />
    </footer>
  </section>
</template>

<style scoped>
.jds-danger-zone {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-inline-size: 0;
  padding: 1.25rem 1.375rem;
  border-radius: var(--ds-radius-card);
  border: 1px solid color-mix(in srgb, var(--danger) 45%, var(--border));
  background: color-mix(in srgb, var(--danger) 6%, var(--card));
  color: var(--foreground);
}

.jds-danger-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.jds-danger-head-copy {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  min-inline-size: 0;
  flex: 1;
}

.jds-danger-eyebrow {
  margin: 0;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--danger);
}

.jds-danger-title-row {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
}

.jds-danger-icon {
  flex: none;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  color: var(--danger);
}

.jds-danger-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--danger);
}

.jds-danger-desc {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.55;
  color: var(--muted-foreground);
}

.jds-danger-head-extra {
  display: inline-flex;
  align-items: center;
  flex: none;
}

.jds-danger-body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-inline-size: 0;
}

.jds-danger-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.625rem;
  padding-block-start: 0.875rem;
  border-block-start: 1px solid color-mix(in srgb, var(--danger) 24%, var(--border));
}

@media (max-width: 640px) {
  .jds-danger-zone {
    padding: 1rem;
  }

  .jds-danger-actions {
    justify-content: stretch;
  }

  .jds-danger-actions :deep(> *) {
    flex: 1 1 auto;
  }
}

@media (forced-colors: active) {
  .jds-danger-zone {
    border: 2px solid CanvasText;
  }
}
</style>
