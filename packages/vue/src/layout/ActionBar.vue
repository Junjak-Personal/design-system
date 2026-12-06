<script setup lang="ts">
import styles from '../../../../src/components/layout/layout.module.css'
defineProps<{ position?: 'inline' | 'sticky' }>()
</script>
<template><footer class="border-t border-border" :class="position === 'sticky' && styles.stickyActions"><div class="flex flex-wrap justify-end gap-2 px-5 py-4" :class="position === 'sticky' && styles.actionGroup"><slot name="secondary" /><slot name="primary"><slot /></slot></div></footer></template>
