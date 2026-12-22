<script setup lang="ts">
import type { AuthLayoutProps } from './types'

withDefaults(defineProps<AuthLayoutProps>(), {
  as: 'main',
})
</script>

<template>
  <component :is="as" data-slot="auth-layout" class="jds-auth-layout">
    <div v-if="$slots.header" class="jds-auth-layout-header">
      <slot name="header" />
    </div>
    <div class="jds-auth-layout-body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="jds-auth-layout-footer">
      <slot name="footer" />
    </div>
  </component>
</template>

<style scoped>
.jds-auth-layout {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-block-size: 100dvh;
  inline-size: 100%;
  background: var(--background);
  color: var(--foreground);
}

.jds-auth-layout-header {
  flex: none;
  padding-inline: 1.5rem;
  padding-block-start: 1.25rem;
}

.jds-auth-layout-body {
  box-sizing: border-box;
  flex: 1;
  display: grid;
  place-items: center;
  padding: 1.5rem;
}

.jds-auth-layout-footer {
  flex: none;
  padding-inline: 1.5rem;
  padding-block-end: 1.5rem;
  text-align: center;
  font-size: 0.75rem;
  color: var(--muted-foreground);
}

@media (max-width: 640px) {
  .jds-auth-layout-header {
    padding-inline: 1rem;
    padding-block-start: 1rem;
  }

  .jds-auth-layout-body {
    padding: 1rem;
  }

  .jds-auth-layout-footer {
    padding-inline: 1rem;
    padding-block-end: 1rem;
  }
}
</style>
