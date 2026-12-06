<script setup lang="ts">
import styles from '../../../../src/components/promotion/promotion.module.css'
defineProps<{ heading?: string; description?: string }>()
</script>

<template>
  <section :class="styles.cta">
    <h2><slot name="heading">{{ heading }}</slot></h2>
    <div v-if="description || $slots.description" :class="styles.lead">
      <slot name="description">{{ description }}</slot>
    </div>
    <div :class="styles.actions"><slot name="actions" /></div>
  </section>
</template>
