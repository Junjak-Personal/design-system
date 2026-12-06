<script setup lang="ts">
import styles from '../../../../src/components/editorial/editorial.module.css'
import { computed } from 'vue'
import type { TerminalLine } from './types'
const props = defineProps<{ lines: readonly TerminalLine[] }>()
const step = computed(() => Math.min(420, 2200 / Math.max(1, props.lines.length - 1)))
</script>

<template>
  <div :class="styles.terminal">
    <div :class="styles.bar" aria-hidden="true"><i /><i /><i /></div>
    <pre
      :class="styles.transcript"
    ><code><span v-for="(line, i) in lines" :key="i" :class="styles.line" :data-kind="line.kind">{{ i ? '\n' : '' }}<span :class="styles.lineText" :style="{ animationDelay: i * step + 'ms', '--type-steps': Math.max(1, Array.from(line.text).length) }">{{ line.text }}</span></span></code></pre>
  </div>
</template>
