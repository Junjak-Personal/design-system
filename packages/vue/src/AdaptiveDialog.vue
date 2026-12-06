<script setup lang="ts">
import { useThemeRoot } from './ui/theme'
import {
  DialogRoot, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, DialogClose,
} from 'reka-ui'

defineOptions({ inheritAttrs: false })
withDefaults(defineProps<{
  title: string
  closeLabel: string
  description?: string
  portalTo?: string | HTMLElement
  appearance?: 'system' | 'light' | 'dark'
  descriptionId?: string
  variant?: 'sheet' | 'dialog' | 'alert'
}>(), { appearance: 'system', variant: 'sheet' })
const themeRoot = useThemeRoot()
const open = defineModel<boolean>('open', { required: true })
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></DialogTrigger>
    <DialogPortal :to="portalTo ?? themeRoot ?? undefined">
      <DialogOverlay class="jds-dialog-backdrop" />
      <DialogContent v-bind="{ ...(!description && { 'aria-describedby': descriptionId }), ...$attrs }"
        class="jds-dialog" :role="variant === 'alert' ? 'alertdialog' : 'dialog'" :data-variant="variant" :data-jds-theme="portalTo || themeRoot ? undefined : appearance">
        <header>
          <DialogTitle>{{ title }}</DialogTitle>
          <DialogClose v-if="variant !== 'alert'" type="button" :aria-label="closeLabel" :title="closeLabel" data-testid="dialog-panel-close">×</DialogClose>
        </header>
        <div class="jds-dialog-body">
          <DialogDescription v-if="description">{{ description }}</DialogDescription>
          <slot />
        </div>
        <footer v-if="$slots.footer"><slot name="footer" /></footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
