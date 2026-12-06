<script setup lang="ts">
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import eye from '@iconify-icons/material-symbols/visibility-outline'
import eyeOff from '@iconify-icons/material-symbols/visibility-off-outline'
import Button from '../ui/Button.vue'
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const { toggleLabel, ...field } = defineProps<FieldLabels & { toggleLabel: string }>()
const model = defineModel<string>({ default: '' })
const visible = ref(false)
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <div class="relative min-w-0">
      <input v-model="model" autocomplete="current-password" spellcheck="false" autocapitalize="none" :type="visible ? 'text' : 'password'"
        class="ds-control min-h-11 w-full pe-12" :data-testid="'form-' + (field.name || 'password') + '-input'" v-bind="{ ...$attrs, ...control }">
      <Button type="button" size="icon-sm" variant="ghost" class="absolute end-1 top-1/2 -translate-y-1/2" :aria-label="toggleLabel" :title="toggleLabel" :aria-controls="control.id"
        :aria-pressed="visible" :disabled="field.disabled" :data-testid="'form-' + (field.name || 'password') + '-reveal'" @click="visible = !visible">
        <Icon :icon="visible ? eyeOff : eye" aria-hidden="true" />
      </Button>
    </div>
  </FieldFrame>
</template>
