<script setup lang="ts">
import styles from '../../../../src/components/layout/page-layout.module.css'
import type { FooterProps } from './types'
withDefaults(defineProps<FooterProps>(), { testPrefix: 'footer' })
</script>
<template><footer :class="[styles.footer, variant === 'compact' && styles.compact]">
  <div v-if="variant !== 'compact'" :class="styles.footerContent">
    <div><div :class="styles.brand"><slot name="brand">{{ brand }}</slot></div><p v-if="description || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p></div>
    <nav v-if="groups?.length" :aria-label="navLabel" :class="styles.groups"><div v-for="(group, i) in groups" :key="group.heading"><h2>{{ group.heading }}</h2><ul>
      <li v-for="(link, j) in group.links" :key="link.href"><a :href="link.href" :target="link.target" :rel="link.target === '_blank' ? 'noopener noreferrer' : undefined" :data-testid="testPrefix + '-open-' + i + '-' + j">{{ link.label }}</a></li>
    </ul></div></nav>
  </div>
  <div v-if="variant === 'compact' || legal || $slots.legal || utilityLinks?.length || $slots.utility" :class="variant === 'compact' ? styles.footerRow : styles.legal">
    <span v-if="variant === 'compact'" :class="styles.brand"><slot name="brand">{{ brand }}</slot></span><span><slot name="legal">{{ legal }}</slot></span>
    <div v-if="utilityLinks?.length || $slots.utility" :class="styles.utility"><nav v-if="utilityLinks?.length" :aria-label="navLabel" :class="styles.utility">
      <a v-for="(link, i) in utilityLinks" :key="link.href" :href="link.href" :target="link.target" :rel="link.target === '_blank' ? 'noopener noreferrer' : undefined" :data-testid="testPrefix + '-utility-open-' + i">{{ link.label }}</a>
    </nav><slot name="utility" /></div>
  </div>
</footer></template>
