<script setup lang="ts">
import styles from '../../../../src/components/promotion/promotion.module.css'
withDefaults(defineProps<{ variant?: 'phone' | 'window' }>(), { variant: 'phone' })
</script>

<template>
  <div :class="styles.frame" :data-variant="variant">
    <div v-if="variant === 'window'" :class="styles.windowBar" aria-hidden="true"><i /><i /><i /></div>
    <div :class="styles.screen"><slot /></div>
  </div>
</template>
