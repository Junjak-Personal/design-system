<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, useId } from 'vue'
import { Icon } from '@iconify/vue'
import menu from '@iconify-icons/material-symbols/menu-rounded'
import Button from '../ui/Button.vue'
import styles from '../../../../src/components/layout/page-layout.module.css'
import type { HeaderProps } from './types'
const props = withDefaults(defineProps<HeaderProps>(), { testPrefix: 'header', collapsible: true })
const id = useId()
const inner = ref<HTMLElement | null>(null)
const linksList = ref<HTMLUListElement | null>(null)
const narrow = ref(false)
const compact = computed(() => props.collapsible && narrow.value)
const open = ref(false)
let observer: ResizeObserver | undefined
onMounted(() => {
  const node = inner.value
  if (!node || !('popover' in HTMLElement.prototype)) return
  const resize = () => { narrow.value = node.clientWidth < 640 }
  resize()
  observer = new ResizeObserver(resize)
  observer.observe(node)
})
onBeforeUnmount(() => observer?.disconnect())
function sync() { open.value = linksList.value?.matches(':popover-open') ?? false }
</script>
<template><header :class="styles.header" :data-sticky="sticky || undefined"><div ref="inner" :class="styles.headerInner">
  <a :href="brandHref" :class="styles.brand" :data-testid="testPrefix + '-brand-open'"><slot name="brand">{{ brand }}</slot></a>
  <nav v-if="links.length" :aria-label="navLabel" :class="styles.nav">
    <Button v-if="compact" variant="outline" size="icon" :aria-label="menuLabel ?? navLabel" :title="menuLabel ?? navLabel" :popovertarget="id" :aria-controls="id" :aria-expanded="open" :data-testid="testPrefix + '-menu-toggle'"><Icon :icon="menu" /></Button>
    <ul :id="id" ref="linksList" :popover="compact ? 'auto' : undefined" :class="styles.links" @toggle="sync">
      <li v-for="(link, i) in links" :key="link.href"><a :href="link.href" :target="link.target" :rel="link.target === '_blank' ? 'noopener noreferrer' : undefined" :aria-current="link.href === activeHref ? 'page' : undefined" :data-testid="testPrefix + '-section-open-' + i" @click="compact && linksList?.hidePopover()">{{ link.label }}</a></li>
    </ul>
  </nav>
  <div v-if="$slots.action" :class="styles.actions"><slot name="action" /></div>
</div></header></template>
