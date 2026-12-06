<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../ui/theme'
import { changeStage, signatureCopy, whiskyStages, type WhiskyStage, type WhiskyStageNotes } from '../../../../src/components/charts/tasting-signatures'
import styles from '../../../../src/components/charts/tasting-profile.module.css'
defineProps<{editable?: boolean}>()
const notes = defineModel<WhiskyStageNotes>()
const locale = useLocale()
const text = computed(() => signatureCopy[locale.value])
function edit(stage: WhiskyStage, event: Event) {
  if (event.currentTarget instanceof HTMLTextAreaElement) notes.value = changeStage(notes.value ?? {}, stage, event.currentTarget.value)
}
</script>
<template>
  <section :class="styles.signature" :aria-label="text.whisky">
    <h3 :class="styles.sectionTitle">{{ text.whisky }}</h3>
    <ol :class="styles.stages">
      <li v-for="stage in whiskyStages" :key="stage">
        <strong>{{ text[stage] }}</strong>
        <textarea v-if="editable" :aria-label="text[stage]" :class="styles.noteInput" rows="2" :data-testid="'whisky-' + stage + '-note'"
          :value="notes?.[stage] ?? ''" @input="edit(stage,$event)" />
        <p v-else>{{ notes?.[stage] || text.missing }}</p>
      </li>
    </ol>
  </section>
</template>
