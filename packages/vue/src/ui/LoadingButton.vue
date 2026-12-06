<script setup lang="ts">
import Button from './Button.vue'
import Spinner from './Spinner.vue'
defineProps<{ loading: boolean; loadingLabel: string }>()
const emit = defineEmits<{ click: [event: MouseEvent] }>()
</script>
<template><Button data-testid="loading-button-submit" :aria-busy="loading || undefined" :aria-disabled="loading || undefined"
  @click="loading ? $event.preventDefault() : emit('click', $event)"><template v-if="loading"><Spinner />{{ loadingLabel }}</template><slot v-else /></Button></template>
