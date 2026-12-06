<script setup lang="ts">
import { ref, useId } from 'vue'
import { useLocale } from '../ui/theme'
import Tag from './Tag.vue'
const props = defineProps<{ label: string; name?: string; placeholder?: string; disabled?: boolean }>()
const model = defineModel<readonly string[]>({ required: true })
const id = useId()
const locale = useLocale()
const input = ref<HTMLInputElement>()
const draft = ref('')
const feedback = ref<{ action: 'duplicate' | 'added' | 'removed'; tag: string } | null>(null)
const labels = {
  ko: { add: '추가', added: '추가했습니다', removed: '삭제했습니다', duplicate: '이미 있는 태그입니다' },
  en: { add: 'Add', added: 'Added', removed: 'Removed', duplicate: 'Tag already exists' },
  ja: { add: '追加', added: '追加しました', removed: '削除しました', duplicate: 'すでに登録されています' },
}
function key(tag: string) { return tag.trim().normalize('NFC').toLowerCase() }
function add() {
  const tag = draft.value.trim()
  if (props.disabled || !tag) return
  if (model.value.some(existing => key(existing) === key(tag))) feedback.value = { action: 'duplicate', tag }
  else {
    model.value = [...model.value, tag]
    draft.value = ''
    feedback.value = { action: 'added', tag }
  }
  input.value?.focus()
}
function remove(index: number) {
  feedback.value = { action: 'removed', tag: model.value[index] }
  model.value = model.value.filter((_, i) => i !== index)
  input.value?.focus()
}
function onKey(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === 'Enter') {
    event.preventDefault()
    if (!event.repeat) add()
  } else if (event.key === 'Backspace' && !draft.value && model.value.length && !event.repeat) {
    event.preventDefault()
    remove(model.value.length - 1)
  }
}
</script>
<template>
  <div class="grid min-w-0 gap-2">
    <label :for="id" class="text-sm font-medium">{{ label }}</label>
    <ul v-if="model.length" :aria-label="label" class="flex flex-wrap gap-1.5">
      <li v-for="(tag, i) in model" :key="tag + '-' + i">
        <Tag :label="tag" removable :disabled="disabled" :remove-test-id="'tags-item-remove-' + i" @remove="remove(i)" />
        <input v-if="name" type="hidden" :name="name" :value="tag" :disabled="disabled">
      </li>
    </ul>
    <div class="flex items-center gap-2">
      <input :id="id" ref="input" v-model="draft" class="ds-control min-w-0 flex-1" type="text" autocomplete="off" enterkeyhint="enter" :placeholder="placeholder" :disabled="disabled"
        :aria-invalid="feedback?.action === 'duplicate' || undefined" :aria-describedby="feedback?.action === 'duplicate' ? id + '-status' : undefined" data-testid="tags-draft-input" @input="feedback = null" @keydown="onKey">
      <button type="button" class="min-h-11 rounded-md border bg-primary px-4 text-primary-foreground" :disabled="disabled || !draft.trim()" data-testid="tags-draft-add" @click="add">{{ labels[locale].add }}</button>
    </div>
    <p :id="id + '-status'" role="status" aria-atomic="true" :class="feedback?.action === 'duplicate' ? 'text-sm text-destructive' : 'sr-only'"><template v-if="feedback">{{ feedback.tag }} · {{ labels[locale][feedback.action] }}</template></p>
  </div>
</template>
