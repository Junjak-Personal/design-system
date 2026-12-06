<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { provideThemeLocale, provideThemeRoot, useLocale, type DesignBrand, type Locale } from './ui/theme'

const props = withDefaults(defineProps<{ appearance?: 'system' | 'light' | 'dark'; brand?: DesignBrand; radius?: number; locale?: Locale }>(), { appearance: 'system' })
const inherited = useLocale()
const language = computed(() => props.locale ?? inherited.value)
provideThemeLocale(language)
provideThemeRoot(useTemplateRef<HTMLElement>('root'))
const variables = computed(() => ({
  '--ds-brand-primary': props.brand?.primary,
  '--ds-brand-on-primary': props.brand?.onPrimary,
  '--ds-brand-secondary': props.brand?.secondary?.background,
  '--ds-brand-on-secondary': props.brand?.secondary?.foreground,
  '--ds-radius-base': props.radius === undefined ? undefined : Math.max(0, props.radius) + 'px',
  '--ds-brand-accent-light': props.brand?.accent.light,
  '--ds-brand-accent-dark': props.brand?.accent.dark,
}))
</script>
<template>
  <div ref="root" class="ds-theme" :lang="language" :data-appearance="appearance" :data-jds-theme="appearance" :style="variables"><slot /></div>
</template>
