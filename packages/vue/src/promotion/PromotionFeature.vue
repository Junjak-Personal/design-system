<script setup lang="ts">
import styles from '../../../../src/components/promotion/promotion.module.css'
import ScrollReveal from '../motion/ScrollReveal.vue'
withDefaults(
  defineProps<{
    heading?: string
    description?: string
    label?: string
    reveal?: boolean
    mediaPosition?: 'start' | 'end'
  }>(),
  { mediaPosition: 'end' },
)
</script>

<template>
  <section :class="styles.feature" :data-media-position="mediaPosition">
    <component :is="reveal ? ScrollReveal : 'div'" :class="styles.featureCopy">
      <p v-if="label || $slots.label" :class="styles.label"><slot name="label">{{ label }}</slot></p>
      <h2><slot name="heading">{{ heading }}</slot></h2>
      <div :class="styles.description"><slot name="description">{{ description }}</slot></div>
    </component>
    <component
      :is="reveal ? ScrollReveal : 'div'"
      :class="styles.featureMedia"
      v-bind="reveal ? { delayStep: 1 } : {}"
      ><slot name="media"
    /></component>
  </section>
</template>
