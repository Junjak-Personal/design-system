<script setup lang="ts">
import { computed, ref, useId, useSlots } from 'vue'
import type { PrefixedTextFieldProps } from './field'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<PrefixedTextFieldProps>(), {
  type: 'text',
  monospacePrefix: true,
})

const model = defineModel<string>({ default: '' })

const slots = useSlots()
const generatedId = useId()
const inputEl = ref<HTMLInputElement | null>(null)

const fieldId = computed(() => props.id ?? generatedId)
const hasHint = computed(() => Boolean(props.hint || slots.hint))
const hasError = computed(() => Boolean(props.error))

const describedBy = computed(() => {
  const ids = [
    props['aria-describedby'],
    hasHint.value ? `${fieldId.value}-hint` : undefined,
    hasError.value ? `${fieldId.value}-error` : undefined,
  ].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
})

const invalidAttr = computed(() => (hasError.value ? 'true' : props['aria-invalid']))

function focusInput() {
  if (!props.disabled) {
    inputEl.value?.focus()
  }
}
</script>

<template>
  <div data-slot="prefixed-text-field" class="jds-prefixed-field">
    <div class="jds-prefixed-label-row">
      <label :for="fieldId" class="jds-prefixed-label">
        {{ label }}<span v-if="required" aria-hidden="true" class="jds-prefixed-required">*</span>
      </label>
      <slot name="label-extra" />
    </div>

    <div
      class="jds-prefixed-control"
      :class="{
        'is-invalid': hasError,
        'is-disabled': disabled,
        'is-readonly': readonly && !disabled,
      }"
      @click="focusInput"
    >
      <span
        class="jds-prefixed-affix jds-prefixed-prefix"
        :class="{ 'is-mono': monospacePrefix }"
        aria-hidden="true"
      >
        {{ prefix }}
      </span>

      <input
        :id="fieldId"
        ref="inputEl"
        v-model="model"
        data-ds-custom
        :type="type"
        :name="name"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :maxlength="maxlength"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :aria-invalid="invalidAttr"
        :aria-describedby="describedBy"
        :data-testid="'form-' + (name || 'prefixed') + '-input'"
        class="jds-prefixed-input"
        v-bind="$attrs"
      >

      <span v-if="suffix" class="jds-prefixed-affix jds-prefixed-suffix" aria-hidden="true">
        {{ suffix }}
      </span>
    </div>

    <p v-if="hasHint" :id="fieldId + '-hint'" class="jds-prefixed-hint">
      <slot name="hint">{{ hint }}</slot>
    </p>

    <p v-if="hasError" :id="fieldId + '-error'" class="jds-prefixed-error" role="alert">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.jds-prefixed-field {
  display: grid;
  min-inline-size: 0;
  gap: 0.375rem;
}

.jds-prefixed-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.jds-prefixed-label {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;
  color: var(--foreground);
}

.jds-prefixed-required {
  margin-inline-start: 0.25rem;
  color: var(--destructive);
}

.jds-prefixed-control {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  min-block-size: 2.75rem;
  min-inline-size: 0;
  padding-inline: 0.75rem;
  gap: 0.25rem;
  border: 1px solid var(--ds-field-border);
  border-radius: var(--ds-radius-control);
  background: var(--card);
  color: var(--foreground);
  cursor: text;
  transition: border-color var(--ds-motion-micro) var(--ds-motion-ease-out);
}

.jds-prefixed-control:focus-within {
  outline: 2px solid var(--accent-foreground);
  outline-offset: 2px;
}

.jds-prefixed-control.is-invalid {
  border-color: var(--destructive);
}

.jds-prefixed-control.is-readonly {
  background: var(--secondary);
}

.jds-prefixed-control.is-disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.jds-prefixed-affix {
  flex: none;
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--muted-foreground);
  user-select: none;
}

.jds-prefixed-affix.is-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.jds-prefixed-input {
  flex: 1;
  min-inline-size: 0;
  inline-size: 100%;
  min-block-size: 2.5rem;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--foreground);
  font-family: inherit;
  font-size: 1rem;
  line-height: 1.4;
  outline: none;
}

.jds-prefixed-input::placeholder {
  color: var(--muted-foreground);
}

.jds-prefixed-input:disabled {
  cursor: not-allowed;
}

.jds-prefixed-hint {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--muted-foreground);
}

.jds-prefixed-error {
  margin: 0;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.45;
  color: var(--destructive);
}

@media (prefers-reduced-motion: reduce) {
  .jds-prefixed-control {
    transition: none;
  }
}
</style>
