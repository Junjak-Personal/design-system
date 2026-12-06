<script setup lang="ts">
import FieldFrame from './FieldFrame.vue'
import type { FieldLabels } from './field'
defineOptions({ inheritAttrs: false })
const { length = 6, ...field } = defineProps<FieldLabels & { length?: 4 | 6 | 8 }>()
const model = defineModel<string>({ default: '' })
function input(event: Event) {
  const target = event.currentTarget as HTMLInputElement
  target.value = target.value.normalize('NFKC').replace(/[^0-9]/g, '').slice(0, length)
  model.value = target.value
}
</script>
<template>
  <FieldFrame v-bind="field" v-slot="{ control }">
    <div dir="ltr" :class="$style.control" :style="{ maxWidth: length * 2.75 + 'rem', '--otp-length': length }">
      <div aria-hidden="true" :class="$style.slots"><span v-for="n in length" :key="n" /></div>
      <input data-ds-custom :value="model" :class="$style.input" type="text" inputmode="numeric" autocomplete="one-time-code" spellcheck="false"
        :pattern="'[0-9]{' + length + '}'" :data-testid="'form-' + (field.name || 'otp') + '-input'" v-bind="{ ...$attrs, ...control }" @input="input">
    </div>
  </FieldFrame>
</template>
<style module src="../../../../src/components/forms/otp.module.css"></style>
