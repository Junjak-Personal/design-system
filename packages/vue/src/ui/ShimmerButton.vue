<script setup lang="ts">
import Button from './Button.vue'
import styles from '../../../../src/components/ui/shimmer-button.module.css'
</script>
<template><Button data-testid="shimmer-action-activate" :class="styles.shimmer"><slot /></Button></template>
