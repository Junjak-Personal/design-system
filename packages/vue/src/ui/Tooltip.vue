<script setup lang="ts">
import { TooltipProvider, TooltipRoot, TooltipTrigger, TooltipContent, TooltipArrow } from 'reka-ui'
import styles from '../../../../src/components/ui/tooltip.module.css'
import type { TooltipProps } from './types'
withDefaults(defineProps<TooltipProps>(), { side: 'top', align: 'center', delayDuration: 350 })
</script>
<template><TooltipProvider :delay-duration="delayDuration"><TooltipRoot>
  <TooltipTrigger as-child><slot /></TooltipTrigger>
  <TooltipContent data-slot="tooltip-content" :class="styles.content" :side="side" :align="align" :side-offset="5" :collision-padding="8">
    {{ content }}<TooltipArrow :class="styles.arrow" :width="10" :height="5" aria-hidden="true" />
  </TooltipContent>
</TooltipRoot></TooltipProvider></template>
