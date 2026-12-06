<script setup lang="ts">
import type { Locale } from '../ui/theme'
import Button from '../ui/Button.vue'
import { computed, useId } from 'vue'
import { Icon } from '@iconify/vue'
import { desktopCopy } from '../../../../src/patterns/desktop/copy'
import search from '@iconify-icons/material-symbols/search'
const props = defineProps<{ locale: Locale }>()
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ apply: []; clear: [] }>()
const id = useId()
const copy = computed(() => desktopCopy[props.locale])
</script>

<template>
  <form class="grid gap-2" @submit.prevent="emit('apply')">
    <fieldset
      class="min-w-0 rounded-lg border border-input px-3 pb-2 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/35"
    >
      <legend class="px-1 text-xs text-muted-foreground"><label :for="id">{{ copy.editor }}</label></legend>
      <textarea
        :id="id"
        v-model="model"
        lang="ja"
        rows="2"
        maxlength="5000"
        class="block w-full resize-y bg-transparent leading-relaxed outline-none"
        data-testid="desktop-source-input"
      />
    </fieldset>
    <span class="text-right text-xs tabular-nums text-muted-foreground">{{ model.length }}/5000</span>
    <div class="flex flex-wrap justify-end gap-2">
      <Button
        variant="outline"
        data-testid="desktop-source-clear"
        @click="
          model = '';
          emit('clear')
        "
        >{{ copy.clear }}</Button
      ><Button variant="outline" type="submit" :disabled="!model.trim()" data-testid="desktop-source-apply"
        ><Icon :icon="search" aria-hidden="true" />{{ copy.search }}</Button
      >
    </div>
  </form>
</template>
