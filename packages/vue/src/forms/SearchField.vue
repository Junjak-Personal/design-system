<script setup lang="ts">
import { ref, useId } from 'vue'
import { Icon } from '@iconify/vue'
import searchIcon from '@iconify-icons/material-symbols/search-rounded'
import clearIcon from '@iconify-icons/material-symbols/close-rounded'
import Button from '../ui/Button.vue'
const { name = 'query' } = defineProps<{ name?: string; label: string; clearLabel: string; submitLabel: string; hideLabel?: boolean; placeholder?: string }>()
const searchInput = defineModel<string>('searchInput', { default: '' })
const appliedQuery = defineModel<string>('appliedQuery', { default: '' })
const emit = defineEmits<{ search: [query: string] }>()
const id = useId()
const input = ref<HTMLInputElement>()
function submit() {
  const query = searchInput.value.trim()
  appliedQuery.value = query
  emit('search', query)
}
function reset() {
  searchInput.value = ''
  appliedQuery.value = ''
  emit('search', '')
  input.value?.focus()
}
</script>
<template>
  <form role="search" :aria-label="label" class="grid gap-2" @submit.prevent="submit" @reset.prevent="reset">
      <label :for="id" :class="hideLabel ? 'sr-only' : 'text-sm font-medium'">{{ label }}</label>
      <div class="flex items-center gap-2">
        <div class="relative min-w-0 flex-1">
          <Icon :icon="searchIcon" aria-hidden="true" class="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input :id="id" ref="input" v-model="searchInput" :name="name" :placeholder="placeholder" inputmode="search" enterkeyhint="search" autocapitalize="none"
            spellcheck="false" class="ds-control min-h-11 w-full ps-10 pe-11" :data-testid="'search-' + name + '-input'">
          <Button v-if="searchInput || appliedQuery" type="reset" size="icon-sm" variant="ghost" :aria-label="clearLabel" :title="clearLabel" class="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-full border bg-secondary px-2" :data-testid="'search-' + name + '-reset'"><Icon :icon="clearIcon" aria-hidden="true" /></Button>
        </div>
        <Button type="submit" class="min-h-11" :data-testid="'search-' + name + '-submit'">{{ submitLabel }}</Button>
      </div>
  </form>
</template>
