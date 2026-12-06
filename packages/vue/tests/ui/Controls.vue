<script setup lang="ts">
import { ref } from 'vue'
import { Button, DropdownMenu, LoadingButton } from '../../src/ui'
import { CommandPalette, Tabs } from '../../src/navigation'
import { AlertDialog } from '../../src/layout'
import { useMessage, useNotification } from '../../src/feedback'
const message = useMessage()
const notification = useNotification()
const selected = ref('first')
const count = ref(0)
const confirmOpen = ref(false)
const commands = [
  { id: 'save', kind: 'action', label: 'Save file', onSelect: () => { count.value++ } },
  { id: 'browse', kind: 'link', label: 'Browse', href: '#browse' },
] as const
const items = [
  { id: 'disabled', label: 'Disabled', disabled: true, onSelect: () => {} },
  { id: 'add', label: 'Add one', onSelect: () => { count.value++ } },
]
function report() {
  const handle = message.loading('Uploading')
  handle.update('Done', { type: 'success', durationMs: 0 })
  notification.info({ title: 'Review', content: 'Open the record', action: { label: 'Read', onClick: () => { count.value++ } } })
}
</script>
<template>
  <Tabs v-model="selected" label="Sections" :items="[{value:'first',label:'First',panel:'First panel'}, {value:'second',label:'Second',panel:'Second panel'}]" />
  <DropdownMenu label="Actions" :items="items" />
  <CommandPalette label="Commands" :commands="commands" shortcut />
  <AlertDialog v-model:open="confirmOpen" title="Delete file?" description="Removes one file" cancel-label="Cancel" confirm-label="Delete" @confirm="count++">
    <template #trigger><Button>Remove</Button></template>
  </AlertDialog>
  <LoadingButton loading loading-label="Saving" @click="count++">Save</LoadingButton>
  <Button @click="report">Report status</Button>
  <output data-testid="ui-total-read">{{ count }}</output>
</template>
