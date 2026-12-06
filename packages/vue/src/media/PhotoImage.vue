<script setup lang="ts">
import { computed, ref, useTemplateRef, watchPostEffect } from 'vue'
import { Icon } from '@iconify/vue'
import unavailable from '@iconify-icons/material-symbols/broken-image-outline'
import { photoCopy, type PhotoSource } from '../../../../src/components/media/photo'
import styles from '../../../../src/components/media/photo.module.css'
import { useLocale } from '../ui/theme'

const props = withDefaults(defineProps<PhotoSource & { loading?: 'eager' | 'lazy' }>(), { loading: 'lazy' })
const image = useTemplateRef<HTMLImageElement>('image')
const status = ref<'loading' | 'ready' | 'error'>('loading')
const sourceKey = computed(() => JSON.stringify([props.src, props.srcSet, props.sizes]))
const locale = useLocale()
watchPostEffect(() => {
  const current = image.value
  if (current) status.value = !current.complete ? 'loading' : current.naturalWidth ? 'ready' : 'error'
})
</script>
<template>
  <span :class="styles.frame" :data-status="status" :aria-busy="status === 'loading'">
    <img ref="image" :key="sourceKey" :class="styles.image" :src="src || undefined" :srcset="srcSet" :sizes="sizes" :alt="alt" :width="width" :height="height"
      :loading="loading" decoding="async" draggable="false" @load="status = 'ready'" @error="status = 'error'">
    <span v-if="status === 'error'" :class="styles.failed" role="img" :aria-label="[photoCopy[locale].unavailable, alt].filter(Boolean).join(' · ')">
      <Icon :icon="unavailable" aria-hidden="true" />{{ photoCopy[locale].unavailable }}
    </span>
  </span>
</template>
