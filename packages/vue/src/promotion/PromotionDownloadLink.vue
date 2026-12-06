<script setup lang="ts">
import Button from '../ui/Button.vue'
import styles from '../../../../src/components/promotion/promotion.module.css'
defineProps<{ href: string; target?: string; rel?: string; caption: string; label: string }>()
</script>

<template>
  <Button variant="outline" as-child :class="styles.downloadLink">
    <a :href="href" :target="target" :rel="rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)">
      <span aria-hidden="true" :class="styles.downloadIcon"><slot name="icon" /></span>
      <span class="flex flex-col items-start">
        <span :class="styles.downloadCaption">{{ caption }}</span>
        <span :class="styles.downloadLabel">{{ label }}</span>
      </span>
    </a>
  </Button>
</template>
