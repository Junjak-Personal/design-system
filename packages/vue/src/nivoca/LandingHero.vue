<script setup lang="ts">
import type { Locale } from '../ui/theme'
import { computed } from 'vue'
import { heroText } from '../../../../src/patterns/landing/landing-copy'
import iconUrl from '../../../../src/patterns/landing/assets/nivoca-icon.webp?no-inline'
import screenshot from '../../../../src/patterns/landing/assets/saved-words.webp?no-inline'
import styles from '../../../../src/patterns/landing/landing.module.css'
import PromotionHero from '../promotion/PromotionHero.vue'
import DeviceFrame from '../promotion/DeviceFrame.vue'
import StoreLinks from './StoreLinks.vue'
const props = defineProps<{ locale: Locale }>()
const copy = computed(() => heroText[props.locale])
</script>

<template>
  <PromotionHero class="ds-theme" data-appearance="dark" :lang="locale" :description="copy.lead">
    <template #heading>{{ copy.title }}<br />NiVoca</template>
    <template #mark
      ><img :src="iconUrl" alt="" width="312" height="312" fetchpriority="high" :class="styles.icon"
    /></template>
    <template #actions><StoreLinks :locale="locale" /></template>
    <template #media
      ><DeviceFrame
        ><img
          :src="screenshot"
          width="680"
          height="1475"
          :alt="copy.imageAlt"
          decoding="async" /></DeviceFrame
    ></template>
  </PromotionHero>
</template>
