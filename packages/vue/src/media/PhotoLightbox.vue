<script setup lang="ts">
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import left from '@iconify-icons/material-symbols/chevron-left'
import right from '@iconify-icons/material-symbols/chevron-right'
import { galleryStep, photoArrow, photoCopy, swipeStart, swipeDirection, type PhotoDirection, type PhotoLightboxProps } from '../../../../src/components/media/photo'
import styles from '../../../../src/components/media/photo.module.css'
import AdaptiveDialog from '../AdaptiveDialog.vue'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
import PhotoImage from './PhotoImage.vue'

const props = defineProps<PhotoLightboxProps & { onGroupStep?: (direction: PhotoDirection) => void }>()
const index = defineModel<number | null>('index', { required: true })
const locale = useLocale()
const text = computed(() => photoCopy[locale.value])
const current = computed(() => index.value === null ? undefined : props.photos[index.value])
let gesture: ReturnType<typeof swipeStart> = null
function endSwipe(event: TouchEvent) {
  const direction = swipeDirection(gesture, event.changedTouches)
  gesture = null
  if (direction && (window.visualViewport?.scale ?? 1) <= 1) move(direction)
}
const directions = [-1, 1] as const
function step(direction: PhotoDirection) {
  return galleryStep(index.value, props.photos.length, direction, props.onGroupStep && (direction === -1 ? props.previousGroupLabel : props.nextGroupLabel))
}
function label(direction: PhotoDirection) {
  const target = step(direction)
  return target?.kind === 'group' ? target.label : direction === -1 ? text.value.previous : text.value.next
}
function move(direction: PhotoDirection) {
  const target = step(direction)
  if (target?.kind === 'photo') index.value = target.index
  if (target?.kind === 'group') props.onGroupStep?.(direction)
}
function onKey(event: KeyboardEvent) {
  const direction = photoArrow(event)
  if (direction && step(direction)) { event.preventDefault(); move(direction) }
}
</script>
<template>
  <AdaptiveDialog variant="dialog" :open="index !== null" :title="title" :close-label="text.close" @update:open="open => { if (!open) index = null }" @keydown="onKey">
    <figure :class="styles.dialogStage" :data-swipe="$slots.stage ? undefined : 'native'"
      @touchstart="gesture = $slots.stage ? null : swipeStart($event.touches)" @touchcancel="gesture = null" @touchend="endSwipe">
      <template v-if="current && index !== null">
        <slot name="stage" :photo="current" :index="index">
          <PhotoImage :src="current.src" :alt="current.alt" :width="current.width" :height="current.height" :src-set="current.srcSet" :sizes="current.sizes" loading="eager" />
        </slot>
        <figcaption v-if="current.caption">{{ current.caption }}</figcaption>
      </template>
      <p v-else-if="index !== null" role="status">{{ text.empty }}</p>
    </figure>
    <template v-if="current && index !== null" #footer>
      <span :class="styles.count" role="status">{{ index + 1 }} / {{ photos.length }}</span>
      <Button v-for="direction in directions" :key="direction" variant="outline" size="icon-touch" :aria-disabled="!step(direction)" class="aria-disabled:opacity-40"
        :aria-label="label(direction)" :title="label(direction)" :data-testid="'lightbox-photo-' + (direction === -1 ? 'previous' : 'next')" @click="move(direction)">
        <Icon :icon="direction === -1 ? left : right" aria-hidden="true" />
      </Button>
    </template>
  </AdaptiveDialog>
</template>
