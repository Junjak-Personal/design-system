<script setup lang="ts">
import { computed, useId, useSlots } from 'vue'
import Separator from '../primitives/Separator.vue'
import type { AuthCardProps } from './types'

const props = withDefaults(defineProps<AuthCardProps>(), {
  headingLevel: 1,
  maxWidth: '28.75rem',
  centered: false,
})

const slots = useSlots()
const titleId = useId()

const headingTag = computed(() => `h${props.headingLevel}`)
const hasHeader = computed(() => Boolean(slots.brand || props.eyebrow || slots['header-meta']))
const hasIntro = computed(() => Boolean(props.title || props.subtitle || slots.title || slots.subtitle))
const hasOauthDivider = computed(() => Boolean(slots.oauth && slots.default))
const cardStyle = computed(() => ({
  '--jds-auth-card-max-w': props.maxWidth,
}))
</script>

<template>
  <div :class="centered ? 'jds-auth-center' : 'jds-auth-inline'">
    <section
      data-slot="auth-card"
      class="jds-auth-card"
      :style="cardStyle"
      :aria-labelledby="title || $slots.title ? titleId : undefined"
    >
      <header v-if="hasHeader" class="jds-auth-head">
        <div class="jds-auth-brand">
          <slot name="brand" />
        </div>
        <div v-if="eyebrow || $slots['header-meta']" class="jds-auth-meta">
          <slot name="header-meta">
            <span class="jds-auth-eyebrow">{{ eyebrow }}</span>
          </slot>
        </div>
      </header>

      <div class="jds-auth-body">
        <div v-if="hasIntro" class="jds-auth-intro">
          <component :is="headingTag" v-if="title || $slots.title" :id="titleId" class="jds-auth-title">
            <slot name="title">{{ title }}</slot>
          </component>
          <p v-if="subtitle || $slots.subtitle" class="jds-auth-subtitle">
            <slot name="subtitle">{{ subtitle }}</slot>
          </p>
        </div>

        <div v-if="$slots.notice" class="jds-auth-notice">
          <slot name="notice" />
        </div>

        <div v-if="$slots.oauth" class="jds-auth-oauth">
          <slot name="oauth" />
        </div>

        <div v-if="hasOauthDivider" class="jds-auth-divider" role="presentation">
          <Separator decorative class="jds-auth-divider-line" />
          <span v-if="oauthDividerLabel || $slots['oauth-divider']" class="jds-auth-divider-label">
            <slot name="oauth-divider">{{ oauthDividerLabel }}</slot>
          </span>
          <Separator v-if="oauthDividerLabel || $slots['oauth-divider']" decorative class="jds-auth-divider-line" />
        </div>

        <div v-if="$slots.default" class="jds-auth-content">
          <slot />
        </div>

        <footer v-if="$slots.footer" class="jds-auth-footer">
          <slot name="footer" />
        </footer>
      </div>
    </section>
  </div>
</template>

<style scoped>
.jds-auth-center {
  box-sizing: border-box;
  display: grid;
  place-items: center;
  inline-size: 100%;
  min-block-size: 100%;
  padding: 1.5rem;
}

.jds-auth-inline {
  display: flex;
  justify-content: center;
  inline-size: 100%;
}

.jds-auth-card {
  box-sizing: border-box;
  inline-size: min(var(--jds-auth-card-max-w, 28.75rem), 100%);
  background: var(--card);
  color: var(--foreground);
  border: 1px solid var(--border);
  border-radius: var(--ds-radius-card);
  overflow: hidden;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.06);
}

.jds-auth-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-block-size: 3.25rem;
  padding-inline: 1.25rem;
  padding-block: 0.5rem;
  border-block-end: 1px solid var(--border);
}

.jds-auth-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
  color: var(--foreground);
}

.jds-auth-meta {
  display: inline-flex;
  align-items: center;
  flex: none;
}

.jds-auth-eyebrow {
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted-foreground);
}

.jds-auth-body {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  padding-inline: 2rem;
  padding-block: 1.75rem 2rem;
}

.jds-auth-intro {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.jds-auth-title {
  margin: 0;
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--foreground);
}

.jds-auth-subtitle {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--muted-foreground);
}

.jds-auth-notice {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.jds-auth-oauth {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.jds-auth-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--muted-foreground);
  font-size: 0.75rem;
}

.jds-auth-divider-line {
  flex: 1;
}

.jds-auth-divider-label {
  flex: none;
  white-space: nowrap;
}

.jds-auth-content {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.jds-auth-footer {
  padding-block-start: 0.25rem;
  text-align: center;
  font-size: 0.875rem;
  color: var(--muted-foreground);
}

@media (max-width: 640px) {
  .jds-auth-center {
    padding: 1rem;
  }

  .jds-auth-head {
    padding-inline: 1rem;
  }

  .jds-auth-body {
    padding-inline: 1.25rem;
    padding-block: 1.375rem 1.5rem;
  }
}
</style>
