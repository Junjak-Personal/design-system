<script setup lang="ts">
import type { MotionEntranceProps } from './model'
import styles from '../../../../src/components/motion/motion.module.css'
withDefaults(defineProps<MotionEntranceProps>(), { effect: 'fade' })
</script>
<template><div data-slot="motion-entrance" :data-effect="effect" :class="styles.entrance"><slot /></div></template>
