<script setup lang="ts">
import type { Locale } from '../ui/theme'
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import android from '@iconify-icons/material-symbols/android'
import desktop from '@iconify-icons/material-symbols/desktop-mac-outline'
import appstore from '@iconify-icons/material-symbols/phone-iphone'
import { appStores } from '../../../../src/patterns/landing/landing-copy'
import PromotionDownloadLink from '../promotion/PromotionDownloadLink.vue'
const props = defineProps<{ kind: keyof typeof appStores; locale: Locale; href?: string; testId?: string }>()
const store = computed(() => appStores[props.kind])
const icons = { android, desktop, appstore }
</script>

<template>
  <PromotionDownloadLink
    :href="href ?? store.href"
    :caption="store.caption[locale]"
    :label="store.name"
    target="_blank"
    :lang="locale"
    :data-testid="testId ?? 'landing-' + kind + '-open'"
  >
    <template #icon><Icon :icon="icons[kind]" width="26" height="26" /></template>
  </PromotionDownloadLink>
</template>
