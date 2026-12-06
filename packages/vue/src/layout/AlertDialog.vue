<script setup lang="ts">
import { AlertDialogRoot, AlertDialogTrigger, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from 'reka-ui'
import { useThemeRoot } from '../ui/theme'
import Button from '../ui/Button.vue'
defineProps<{ title: string; description: string; confirmLabel: string; cancelLabel: string; portalTo?: string | HTMLElement }>()
const themeRoot = useThemeRoot()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ confirm: [] }>()
</script>
<template><AlertDialogRoot v-model:open="open"><AlertDialogTrigger v-if="$slots.trigger" as-child><slot name="trigger" /></AlertDialogTrigger>
  <AlertDialogPortal :to="portalTo ?? themeRoot ?? undefined"><AlertDialogOverlay class="jds-dialog-backdrop" /><AlertDialogContent class="jds-dialog" :data-jds-theme="portalTo || themeRoot ? undefined : 'system'" data-variant="dialog">
    <header><AlertDialogTitle>{{ title }}</AlertDialogTitle></header><div class="jds-dialog-body"><AlertDialogDescription>{{ description }}</AlertDialogDescription></div>
    <footer><AlertDialogCancel as-child><Button variant="outline" data-testid="alert-dialog-cancel">{{ cancelLabel }}</Button></AlertDialogCancel>
      <AlertDialogAction as-child><Button variant="destructive" class="jds-alert-confirm" data-testid="alert-dialog-confirm" @click="emit('confirm')">{{ confirmLabel }}</Button></AlertDialogAction></footer>
  </AlertDialogContent></AlertDialogPortal>
</AlertDialogRoot></template>

<style scoped>
.jds-dialog > footer .jds-alert-confirm { background: var(--danger-fill); color: var(--danger-foreground); border-color: var(--danger-fill); }
</style>
