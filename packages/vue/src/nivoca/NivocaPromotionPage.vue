<script setup lang="ts">
import type { Locale } from '../ui/theme'
import { computed, useId } from 'vue'
import { site, copy } from '../../../../src/patterns/landing/promotion-copy'
import logo from '../../../../src/patterns/landing/assets/nivoca-logo.webp?no-inline'
import dictionary from '../../../../src/patterns/landing/assets/dictionary.webp?no-inline'
import quiz from '../../../../src/patterns/landing/assets/quiz.webp?no-inline'
import { DeviceFrame, PromotionCta, PromotionFeature, PromotionHeader, PromotionFooter } from '../promotion'
import StoreLinks from './StoreLinks.vue'
import LandingHero from './LandingHero.vue'
const props = defineProps<{ locale: Locale }>()
const id = useId()
const text = computed(() => copy[props.locale])
const links = computed(() => [
  { label: text.value.intro, href: '#' + id + '-features' },
  { label: text.value.download, href: '#' + id + '-download' },
  { label: text.value.desktop, href: site + '/desktop', target: '_blank' },
])
const groups = computed(() => [
  { heading: 'NiVoca', links: links.value },
  {
    heading: text.value.guides,
    links: [
      { label: text.value.ai, href: site + '/guide/ai/', target: '_blank' },
      { label: text.value.extension, href: site + '/guide/extension/', target: '_blank' },
    ],
  },
  {
    heading: text.value.support,
    links: [
      { label: text.value.contact, href: site + '/contact', target: '_blank' },
      { label: text.value.privacy, href: site + '/privacy_policy/', target: '_blank' },
    ],
  },
])
const sections = ['dictionary', 'quiz'] as const
</script>

<template>
  <div :id="id + '-top'" class="ds-theme" data-appearance="dark" :lang="locale">
    <PromotionHeader :brand-href="'#' + id + '-top'" :nav-label="text.navigation" :links="links">
      <template #brand><img :src="logo" alt="NiVoca" width="240" height="59" /></template>
      <template #action
        ><a
          class="inline-flex items-center rounded-md bg-primary px-4 py-2 text-primary-foreground"
          :href="site + '/contact'"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="promotion-contact-open"
          >{{ text.contact }}</a
        ></template
      >
    </PromotionHeader>
    <main>
      <LandingHero :locale="locale" />
      <PromotionFeature
        v-for="section in sections"
        :id="id + (section === 'dictionary' ? '-features' : '-quiz')"
        :key="section"
        reveal
        :label="text[section][0]"
        :heading="text[section][1]"
        :media-position="section === 'dictionary' ? 'end' : 'start'"
      >
        <template #description
          >{{ text[section][2] }}<strong>{{ text[section][3] }}</strong>{{ text[section][4] }}</template
        >
        <template #media
          ><DeviceFrame
            ><img
              :src="section === 'dictionary' ? dictionary : quiz"
              :alt="text[section][5]"
              width="640"
              :height="section === 'dictionary' ? 1391 : 1388"
              loading="lazy"
              decoding="async" /></DeviceFrame
        ></template>
      </PromotionFeature>
      <PromotionCta :id="id + '-download'" :heading="text.cta" :description="text.lead"
        ><template #actions><StoreLinks :locale="locale" placement="download" /></template
      ></PromotionCta>
    </main>
    <PromotionFooter
      :description="text.tagline"
      :nav-label="text.footer"
      :groups="groups"
      legal="© 2026 NiVoca. All rights reserved."
      ><template #brand><img :src="logo" alt="NiVoca" width="240" height="59" /></template
    ></PromotionFooter>
  </div>
</template>
