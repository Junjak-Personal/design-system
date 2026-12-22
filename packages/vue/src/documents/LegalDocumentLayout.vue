<script setup lang="ts">
import { computed, useId, useSlots } from 'vue'
import type { LegalDocumentLayoutProps } from './types'

const props = withDefaults(defineProps<LegalDocumentLayoutProps>(), {
  tocLabel: 'Table of contents',
  maxWidth: '45rem',
  testPrefix: 'legal-document',
})

const slots = useSlots()
const titleId = useId()

const hasTopBar = computed(() => Boolean(slots['header-leading'] || slots['header-trailing']))
const hasToc = computed(() => Boolean(slots.toc))
const layoutStyle = computed(() => ({
  '--jds-legal-max-w': props.maxWidth,
}))
</script>

<template>
  <div
    data-slot="legal-document-layout"
    :data-has-toc="hasToc ? 'true' : undefined"
    :data-testid="testPrefix"
    :style="layoutStyle"
    class="jds-legal"
  >
    <div v-if="hasTopBar" class="jds-legal-topbar">
      <div class="jds-legal-topbar-inner">
        <div class="jds-legal-topbar-leading">
          <slot name="header-leading" />
        </div>
        <div class="jds-legal-topbar-trailing">
          <slot name="header-trailing" />
        </div>
      </div>
    </div>

    <div class="jds-legal-container">
      <header class="jds-legal-header">
        <h1 :id="titleId" class="jds-legal-title">{{ title }}</h1>
        <p v-if="subtitle" class="jds-legal-subtitle">{{ subtitle }}</p>
        <p v-if="updatedAt" class="jds-legal-updated" :data-testid="`${testPrefix}-updated`">
          <span v-if="updatedAtLabel" class="jds-legal-updated-label">{{ updatedAtLabel }}: </span>
          <time v-if="updatedAtDatetime" :datetime="updatedAtDatetime">{{ updatedAt }}</time>
          <span v-else>{{ updatedAt }}</span>
        </p>
      </header>

      <div class="jds-legal-grid" :class="{ 'has-toc': hasToc }">
        <aside v-if="hasToc" class="jds-legal-toc-aside">
          <nav
            class="jds-legal-toc"
            :aria-label="tocLabel"
            :data-testid="`${testPrefix}-toc`"
          >
            <slot name="toc" />
          </nav>
        </aside>

        <article class="jds-legal-article" :aria-labelledby="titleId">
          <slot />
        </article>
      </div>

      <footer v-if="$slots.footer" class="jds-legal-footer" :data-testid="`${testPrefix}-footer`">
        <slot name="footer" />
      </footer>
    </div>
  </div>
</template>

<style scoped>
.jds-legal {
  box-sizing: border-box;
  inline-size: 100%;
  min-block-size: 100%;
  background: var(--background);
  color: var(--foreground);
}

.jds-legal-topbar {
  border-block-end: 1px solid var(--border);
  background: var(--background);
}

.jds-legal-topbar-inner {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  inline-size: min(100%, calc(var(--jds-legal-max-w, 45rem) + 18rem));
  margin-inline: auto;
  min-block-size: 3.25rem;
  padding-inline: 1.5rem;
  padding-block: 0.5rem;
}

.jds-legal-topbar-leading,
.jds-legal-topbar-trailing {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
}

.jds-legal-container {
  box-sizing: border-box;
  inline-size: min(100%, var(--jds-legal-max-w, 45rem));
  margin-inline: auto;
  padding-inline: 1.5rem;
  padding-block: 2rem 3.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.jds-legal[data-has-toc='true'] .jds-legal-container {
  inline-size: min(100%, calc(var(--jds-legal-max-w, 45rem) + 16rem));
}

.jds-legal-header {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-block-end: 1.25rem;
  border-block-end: 1px solid var(--border);
}

.jds-legal-title {
  margin: 0;
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--foreground);
}

.jds-legal-subtitle {
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}

.jds-legal-updated {
  margin: 0;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground);
}

.jds-legal-grid {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  min-inline-size: 0;
}

.jds-legal-toc-aside {
  min-inline-size: 0;
}

.jds-legal-toc {
  padding: 1rem 1.125rem;
  border: 1px solid var(--border);
  border-radius: var(--ds-radius-card);
  background: var(--card);
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}

.jds-legal-article {
  min-inline-size: 0;
  max-inline-size: var(--jds-legal-max-w, 45rem);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  color: var(--muted-foreground);
  font-size: 0.9375rem;
  line-height: 1.75;
}

.jds-legal-article :deep(section) {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.jds-legal-article :deep(h2) {
  margin: 0;
  font-size: 1.1875rem;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: var(--foreground);
}

.jds-legal-article :deep(h3) {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--foreground);
}

.jds-legal-article :deep(p) {
  margin: 0;
}

.jds-legal-article :deep(ul),
.jds-legal-article :deep(ol) {
  margin: 0;
  padding-inline-start: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.jds-legal-article :deep(strong) {
  color: var(--foreground);
  font-weight: 600;
}

.jds-legal-article :deep(a) {
  color: var(--accent-foreground);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.jds-legal-article :deep(hr) {
  border: 0;
  border-block-start: 1px solid var(--border);
  margin-block: 0.5rem;
}

.jds-legal-article :deep(blockquote) {
  margin: 0;
  padding-inline-start: 1rem;
  border-inline-start: 2px solid var(--border-strong);
  color: var(--muted-foreground);
}

.jds-legal-footer {
  padding-block-start: 1.5rem;
  border-block-start: 1px solid var(--border);
  font-size: 0.8125rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}

@media (min-width: 64rem) {
  .jds-legal-grid.has-toc {
    display: grid;
    grid-template-columns: minmax(0, 14rem) minmax(0, var(--jds-legal-max-w, 45rem));
    align-items: start;
    gap: 2.25rem;
  }

  .jds-legal-toc-aside {
    position: sticky;
    inset-block-start: 1.5rem;
  }
}

@media (max-width: 640px) {
  .jds-legal-topbar-inner {
    padding-inline: 1rem;
  }

  .jds-legal-container {
    padding-inline: 1rem;
    padding-block: 1.25rem 2.5rem;
  }
}
</style>
