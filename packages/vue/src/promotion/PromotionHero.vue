<script setup lang="ts">
import styles from '../../../../src/components/promotion/promotion.module.css'
withDefaults(defineProps<{ heading?: string; description?: string; mediaWidth?: 'phone' | 'wide' }>(), {
  mediaWidth: 'phone',
})
</script>

<template>
  <section :class="styles.hero">
    <div v-if="$slots.mark" :class="styles.mark"><slot name="mark" /></div>
    <h1><slot name="heading">{{ heading }}</slot></h1>
    <div :class="styles.lead"><slot name="description">{{ description }}</slot></div>
    <div v-if="$slots.actions" :class="styles.actions"><slot name="actions" /></div>
    <div v-if="$slots.media" :class="styles.heroMedia" :data-width="mediaWidth"><slot name="media" /></div>
  </section>
</template>
