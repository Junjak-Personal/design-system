<script setup lang="ts">
import type { PhotoTileProps } from '../../../../src/components/media/photo'
import styles from '../../../../src/components/media/photo.module.css'
import PhotoImage from './PhotoImage.vue'
import Badge from '../ui/Badge.vue'
defineProps<PhotoTileProps>()
</script>
<template>
  <span :class="styles.tile">
    <span :class="styles.preview">
      <PhotoImage :src="src" :src-set="srcSet" :sizes="sizes" :alt="alt" :width="width" :height="height" />
      <Badge v-if="ordinal !== undefined" :class="styles.ordinal">{{ String(ordinal).padStart(2, '0') }}</Badge>
      <span v-if="$slots.corner" :class="styles.corner"><slot name="corner" /></span>
      <span v-if="representativeLabel || coverLabel" :class="styles.labels">
        <Badge v-if="representativeLabel" :class="styles.representative">{{ representativeLabel }}</Badge>
        <Badge v-if="coverLabel" :class="styles.cover">{{ coverLabel }}</Badge>
      </span>
    </span>
    <span v-if="caption || $slots.actions" :class="styles.bar"><span>{{ caption }}</span><slot name="actions" /></span>
  </span>
</template>
