<script setup lang="ts" generic="Id extends string">
import { useId } from 'vue'
import styles from '../../../../src/components/layout/layout.module.css'
import Button from '../ui/Button.vue'
import SkipLink from './SkipLink.vue'
import type { ShellDestination } from './types'
defineProps<{ brand?: string; navigationLabel: string; items: readonly ShellDestination<Id>[]; skipLabel?: string }>()
const active = defineModel<Id>('active', { required: true })
const emit = defineEmits<{ navigate: [id: Id] }>()
const mainId = useId()
</script>
<template><div :class="styles.shell"><SkipLink :target-id="mainId" :label="skipLabel" /><div :class="styles.frame">
  <nav :aria-label="navigationLabel" :class="styles.nav"><div :class="styles.brand"><slot name="brand">{{ brand }}</slot></div><div :class="styles.items">
    <Button v-for="item in items" :key="item.id" :variant="active === item.id ? 'default' : 'outline'" :aria-current="active === item.id ? 'page' : undefined" :title="item.label" :aria-label="item.label" :data-testid="'shell-nav-open-' + item.id" :class="styles.destination" @click="active = item.id; emit('navigate', item.id)">
      <span aria-hidden="true" class="grid shrink-0 place-items-center"><slot name="icon" :item="item" /></span><span :class="styles.label">{{ item.label }}</span>
    </Button>
  </div></nav>
  <main :id="mainId" tabindex="-1" :class="styles.main"><slot name="header" /><slot /></main>
</div></div></template>
