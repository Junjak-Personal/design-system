<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AdaptiveDialog from '../AdaptiveDialog.vue'
import Button from '../ui/Button.vue'
import { useLocale } from '../ui/theme'
import type { PaletteCommand } from './types'
const props = defineProps<{ label: string; commands: readonly PaletteCommand[]; shortcut?: boolean }>()
const locale = useLocale()
const copy = {
  ko: { search: '명령 검색', submit: '검색', clear: '검색 초기화', close: '닫기', empty: '일치하는 명령이 없습니다.' },
  en: { search: 'Search commands', submit: 'Search', clear: 'Clear search', close: 'Close', empty: 'No matching commands.' },
  ja: { search: 'コマンドを検索', submit: '検索', clear: '検索をクリア', close: '閉じる', empty: '一致するコマンドがありません。' },
}
const open = ref(false)
const searchInput = ref('')
const appliedQuery = ref('')
const field = ref<HTMLInputElement | null>(null)
const results = ref<HTMLUListElement | null>(null)
const matches = computed(() => props.commands.filter(command => [command.label, ...(command.keywords ?? [])].some(term =>
  term.toLocaleLowerCase(locale.value).includes(appliedQuery.value.toLocaleLowerCase(locale.value)))))
function reset() { searchInput.value = ''; appliedQuery.value = '' }
watch(open, state => { if (state) reset() }, { flush: 'sync' })
function shortcutKey(event: KeyboardEvent) {
  if (!props.shortcut || event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey ||
    !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || document.querySelector('dialog[open], [role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')) return
  event.preventDefault()
  open.value = true
}
function move(event: KeyboardEvent) {
  if (event.isComposing || !['ArrowUp','ArrowDown'].includes(event.key)) return
  const buttons = Array.from(results.value?.querySelectorAll<HTMLElement>('button,a') ?? [])
  const index = buttons.findIndex(node => node === document.activeElement)
  if (!buttons.length || (index < 0 && document.activeElement !== field.value)) return
  event.preventDefault()
  const offset = event.key === 'ArrowDown' ? 1 : -1
  buttons[index < 0 ? (offset > 0 ? 0 : buttons.length-1) : (index + offset + buttons.length) % buttons.length].focus()
}
onMounted(() => document.addEventListener('keydown', shortcutKey))
onBeforeUnmount(() => document.removeEventListener('keydown', shortcutKey))
function autofocus(event: Event) { event.preventDefault(); field.value?.focus() }
</script>
<template><AdaptiveDialog v-model:open="open" :title="label" :close-label="copy[locale].close" variant="dialog" @open-auto-focus="autofocus">
  <template #trigger><Button variant="outline" data-testid="command-palette-open">{{ label }}<kbd v-if="shortcut" class="rounded border bg-muted px-1 text-xs">Ctrl / ⌘ K</kbd></Button></template>
  <div class="grid gap-3" @keydown="move">
    <form role="search" class="grid gap-2" @submit.prevent="appliedQuery = searchInput.trim()">
      <label class="grid min-w-0 gap-1 text-sm font-medium">{{ copy[locale].search }}
        <input ref="field" v-model="searchInput" type="search" class="ds-control min-h-10 rounded-md border bg-card px-3" data-testid="command-search-input" />
      </label>
      <div class="flex justify-end gap-2"><Button variant="outline" data-testid="command-search-clear" @click="reset(); field?.focus()">{{ copy[locale].clear }}</Button><Button type="submit" data-testid="command-search-submit">{{ copy[locale].submit }}</Button></div>
    </form>
    <ul v-if="matches.length" ref="results" class="grid max-h-64 gap-1 overflow-auto p-1"><li v-for="(command, i) in matches" :key="command.id">
      <Button v-if="command.kind === 'link'" as-child variant="outline" class="w-full justify-start"><a :href="command.href" :target="command.target" :data-testid="'command-result-open-' + i" @click="open = false">{{ command.label }}</a></Button>
      <Button v-else variant="outline" class="w-full justify-start" :data-testid="'command-result-run-' + i" @click="open = false; command.onSelect()">{{ command.label }}</Button>
    </li></ul><p v-else role="status" class="py-3 text-sm text-muted-foreground">{{ copy[locale].empty }}</p>
  </div>
</AdaptiveDialog></template>
