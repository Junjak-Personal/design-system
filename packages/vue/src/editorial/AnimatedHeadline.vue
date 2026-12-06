<script setup lang="ts">
import styles from '../../../../src/components/editorial/editorial.module.css'
import { computed } from 'vue'
const props = withDefaults(
  defineProps<{
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    text: string
    direction?: 'up' | 'left'
    delayMs?: number
  }>(),
  { as: 'h2', direction: 'up', delayMs: 0 },
)
const segments =
  typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null
const runs = computed(() => {
  let position = 0
  return props.text.split(/(\s+)/u).map((text) => {
    const glyphs = segments ? Array.from(segments.segment(text), (item) => item.segment) : Array.from(text)
    const start = position
    position += glyphs.length
    return { text, glyphs, start }
  })
})
const count = computed(() =>
  Math.max(
    1,
    runs.value.reduce((sum, run) => sum + run.glyphs.length, 0),
  ),
)
</script>

<template>
  <component :is="as" :class="styles.headline" :data-direction="direction" :aria-label="text"
    ><span :key="direction + text" aria-hidden="true"
      ><template v-for="(run, i) in runs" :key="i"
        ><span v-if="run.text.trim()" :class="styles.run"
          ><span
            v-for="(glyph, j) in run.glyphs"
            :key="j"
            :class="styles.glyph"
            :style="{ animationDelay: Math.max(0, delayMs) + ((run.start + j) * 300) / count + 'ms' }"
            >{{ glyph }}</span
          ></span
        ><template v-else>{{ run.text }}</template></template
      ></span
    ></component
  >
</template>
