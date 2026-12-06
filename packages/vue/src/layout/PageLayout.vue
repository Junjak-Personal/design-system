<script setup lang="ts">
import { useId } from 'vue'
import styles from '../../../../src/components/layout/page-layout.module.css'
import SkipLink from './SkipLink.vue'
defineProps<{ skipLabel?: string }>()
const mainId = useId()
</script>
<template><div :class="styles.page"><SkipLink :target-id="mainId" :label="skipLabel" /><slot name="header" /><main :id="mainId" tabindex="-1" :class="styles.content"><slot /></main><slot name="footer" /></div></template>
