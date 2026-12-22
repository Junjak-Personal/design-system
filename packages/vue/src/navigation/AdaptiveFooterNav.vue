<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { AdaptiveFooterNavProps, FooterNavItem } from './types'

const props = withDefaults(defineProps<AdaptiveFooterNavProps>(), {
  navLabel: 'Primary',
  heightCssVar: '--nav-h',
  mobilePosition: 'fixed',
  testPrefix: 'footer-nav',
})

const emit = defineEmits<{
  select: [item: FooterNavItem, event: MouseEvent]
}>()

const footerEl = ref<HTMLElement | null>(null)
const layoutOverride = ref<'mobile' | 'desktop' | undefined>(undefined)

let resizeObserver: ResizeObserver | null = null
let mediaQuery: MediaQueryList | null = null
let appliedCssVar: string | null = null

const itemCountStyle = computed(() => ({
  '--jds-afn-count': String(Math.max(1, props.items.length)),
}))

function clearAppliedCssVar() {
  if (appliedCssVar && typeof document !== 'undefined') {
    document.documentElement.style.removeProperty(appliedCssVar)
    appliedCssVar = null
  }
}

function syncHeightVar() {
  if (typeof document === 'undefined') return
  const varName = props.heightCssVar
  if (!varName) {
    clearAppliedCssVar()
    return
  }
  const el = footerEl.value
  if (!el) return
  if (appliedCssVar && appliedCssVar !== varName) {
    document.documentElement.style.removeProperty(appliedCssVar)
  }
  const height = Math.round(el.getBoundingClientRect().height || el.offsetHeight)
  if (height > 0) {
    document.documentElement.style.setProperty(varName, `${height}px`)
    appliedCssVar = varName
  }
}

function handleMediaChange(event: MediaQueryListEvent | MediaQueryList) {
  layoutOverride.value = event.matches ? 'mobile' : 'desktop'
}

function setupBreakpointObserver() {
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', handleMediaChange)
    mediaQuery = null
  }
  if (typeof window === 'undefined' || props.breakpoint === undefined) {
    layoutOverride.value = undefined
    return
  }
  const bp = Math.max(0, Math.round(props.breakpoint))
  mediaQuery = window.matchMedia(`(max-width: ${bp}px)`)
  handleMediaChange(mediaQuery)
  mediaQuery.addEventListener('change', handleMediaChange)
}

function resolveTag(item: FooterNavItem) {
  if (item.disabled) return 'button'
  if (item.to !== undefined && props.linkComponent) return props.linkComponent
  if (item.to !== undefined || item.href !== undefined) return 'a'
  return 'button'
}

function resolveLinkAttrs(item: FooterNavItem) {
  if (item.disabled) {
    return { type: 'button', disabled: true, 'aria-disabled': 'true' }
  }
  if (item.to !== undefined && props.linkComponent) {
    return { to: item.to }
  }
  if (item.href !== undefined) {
    return {
      href: item.href,
      target: item.target,
      rel: item.target === '_blank' ? 'noopener noreferrer' : undefined,
    }
  }
  if (typeof item.to === 'string') {
    return { href: item.to }
  }
  if (item.to && typeof item.to === 'object' && item.to.path) {
    return { href: item.to.path }
  }
  return { type: 'button' }
}

function onItemClick(item: FooterNavItem, event: MouseEvent) {
  if (item.disabled) {
    event.preventDefault()
    return
  }
  emit('select', item, event)
}

onMounted(() => {
  setupBreakpointObserver()
  syncHeightVar()
  if (typeof ResizeObserver !== 'undefined' && footerEl.value) {
    resizeObserver = new ResizeObserver(() => {
      syncHeightVar()
    })
    resizeObserver.observe(footerEl.value)
  }
})

watch(() => props.breakpoint, () => {
  setupBreakpointObserver()
  syncHeightVar()
})

watch(() => props.heightCssVar, () => {
  syncHeightVar()
})

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', handleMediaChange)
    mediaQuery = null
  }
  clearAppliedCssVar()
})
</script>

<template>
  <footer
    ref="footerEl"
    data-slot="adaptive-footer-nav"
    :data-layout="layoutOverride"
    :data-mobile-position="mobilePosition"
    :data-testid="testPrefix"
    :style="itemCountStyle"
    class="jds-afn"
  >
    <div v-if="$slots.leading" class="jds-afn-leading">
      <slot name="leading" />
    </div>
    <div v-else class="jds-afn-leading" aria-hidden="true" />

    <nav class="jds-afn-nav" :aria-label="navLabel">
      <ul class="jds-afn-list">
        <li
          v-for="item in items"
          :key="item.id"
          class="jds-afn-item"
          :data-active="item.active ? 'true' : undefined"
          :data-emphasis="item.emphasis ?? 'default'"
        >
          <component
            :is="resolveTag(item)"
            v-bind="resolveLinkAttrs(item)"
            class="jds-afn-link"
            :class="{
              'is-active': item.active,
              'is-primary': item.emphasis === 'primary',
              'is-disabled': item.disabled,
            }"
            :aria-current="item.active ? 'page' : undefined"
            :aria-label="item.ariaLabel"
            :data-testid="item.testId ?? `${testPrefix}-item-${item.id}`"
            @click="onItemClick(item, $event)"
          >
            <slot name="item" :item="item" :active="Boolean(item.active)">
              <span
                v-if="$slots.icon"
                class="jds-afn-icon"
                :class="{ 'is-primary-pill': item.emphasis === 'primary' }"
                aria-hidden="true"
              >
                <slot name="icon" :item="item" :active="Boolean(item.active)" />
              </span>
              <span class="jds-afn-label">{{ item.label }}</span>
              <slot name="badge" :item="item" :active="Boolean(item.active)">
                <span
                  v-if="item.badge !== undefined && item.badge !== ''"
                  class="jds-afn-badge"
                  :data-testid="`${testPrefix}-badge-${item.id}`"
                >{{ item.badge }}</span>
              </slot>
            </slot>
          </component>
        </li>
      </ul>
    </nav>

    <div v-if="$slots.trailing" class="jds-afn-trailing">
      <slot name="trailing" />
    </div>
    <div v-else class="jds-afn-trailing" aria-hidden="true" />
  </footer>
</template>

<style scoped>
.jds-afn {
  position: relative;
  z-index: 40;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem;
  min-block-size: 3.5rem;
  padding-inline: 1.25rem;
  padding-block: 0.375rem;
  background: var(--background);
  color: var(--foreground);
  border-block-start: 1px solid var(--border);
}

.jds-afn-leading,
.jds-afn-trailing {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-inline-size: 0;
  color: var(--muted-foreground);
  font-size: 0.75rem;
}

.jds-afn-trailing {
  justify-content: flex-end;
}

.jds-afn-nav {
  min-inline-size: 0;
}

.jds-afn-list {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.jds-afn-item {
  display: flex;
  min-inline-size: 0;
}

.jds-afn-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-block-size: 2.25rem;
  min-inline-size: 2.75rem;
  padding-inline: 0.75rem;
  padding-block: 0.25rem;
  border: 0;
  border-radius: var(--ds-radius-control);
  background: transparent;
  color: var(--muted-foreground);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--ds-motion-micro) var(--ds-motion-ease-out),
    color var(--ds-motion-micro) var(--ds-motion-ease-out);
}

@media (hover: hover) {
  .jds-afn-link:not(.is-disabled):hover {
    background: var(--secondary);
    color: var(--foreground);
  }
}

.jds-afn-link.is-active {
  background: var(--secondary);
  color: var(--foreground);
  font-weight: 600;
}

.jds-afn-link.is-primary {
  background: var(--primary);
  color: var(--primary-foreground);
  font-weight: 600;
}

@media (hover: hover) {
  .jds-afn-link.is-primary:not(.is-disabled):hover {
    background: color-mix(in srgb, var(--primary) 88%, var(--foreground));
    color: var(--primary-foreground);
  }
}

.jds-afn-link.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.jds-afn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.jds-afn-label {
  overflow: hidden;
  text-overflow: ellipsis;
  max-inline-size: 100%;
}

.jds-afn-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 1.125rem;
  block-size: 1.125rem;
  padding-inline: 0.3125rem;
  border-radius: 9999px;
  background: var(--danger-fill);
  color: var(--danger-foreground);
  font-size: 0.6875rem;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.jds-afn[data-layout='mobile'] {
  display: block;
  min-block-size: 0;
  padding-inline: 0.375rem;
  padding-block-start: 0.25rem;
  padding-block-end: calc(0.25rem + env(safe-area-inset-bottom, 0px));
}

.jds-afn[data-layout='mobile'][data-mobile-position='fixed'] {
  position: fixed;
  inset-inline: 0;
  inset-block-end: 0;
}

.jds-afn[data-layout='mobile'] .jds-afn-leading,
.jds-afn[data-layout='mobile'] .jds-afn-trailing {
  display: none;
}

.jds-afn[data-layout='mobile'] .jds-afn-list {
  display: grid;
  grid-template-columns: repeat(var(--jds-afn-count, 5), minmax(0, 1fr));
  gap: 0.125rem;
}

.jds-afn[data-layout='mobile'] .jds-afn-item {
  justify-content: stretch;
}

.jds-afn[data-layout='mobile'] .jds-afn-link {
  flex-direction: column;
  gap: 0.125rem;
  inline-size: 100%;
  min-block-size: 3rem;
  min-inline-size: 2.75rem;
  padding-inline: 0.125rem;
  padding-block: 0.25rem;
  border-radius: var(--ds-radius-badge);
  font-size: 0.6875rem;
}

.jds-afn[data-layout='mobile'] .jds-afn-link.is-active {
  background: transparent;
  color: var(--foreground);
}

.jds-afn[data-layout='mobile'] .jds-afn-link.is-active::before {
  content: '';
  position: absolute;
  inset-block-start: -0.25rem;
  inset-inline: 22%;
  block-size: 2px;
  border-radius: 2px;
  background: var(--foreground);
}

.jds-afn[data-layout='mobile'] .jds-afn-link.is-primary {
  background: transparent;
  color: var(--foreground);
}

.jds-afn[data-layout='mobile'] .jds-afn-link.is-primary .is-primary-pill {
  min-inline-size: 2.375rem;
  min-block-size: 1.875rem;
  padding-inline: 0.5rem;
  border-radius: var(--ds-radius-control);
  background: var(--primary);
  color: var(--primary-foreground);
}

.jds-afn[data-layout='mobile'] .jds-afn-link.is-primary:not(:has(.is-primary-pill)) {
  background: var(--primary);
  color: var(--primary-foreground);
}

.jds-afn[data-layout='mobile'] .jds-afn-badge {
  position: absolute;
  inset-block-start: 0.1875rem;
  inset-inline-end: 0.375rem;
}

@media (max-width: 900px) {
  .jds-afn:not([data-layout]) {
    display: block;
    min-block-size: 0;
    padding-inline: 0.375rem;
    padding-block-start: 0.25rem;
    padding-block-end: calc(0.25rem + env(safe-area-inset-bottom, 0px));
  }

  .jds-afn:not([data-layout])[data-mobile-position='fixed'] {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
  }

  .jds-afn:not([data-layout]) .jds-afn-leading,
  .jds-afn:not([data-layout]) .jds-afn-trailing {
    display: none;
  }

  .jds-afn:not([data-layout]) .jds-afn-list {
    display: grid;
    grid-template-columns: repeat(var(--jds-afn-count, 5), minmax(0, 1fr));
    gap: 0.125rem;
  }

  .jds-afn:not([data-layout]) .jds-afn-item {
    justify-content: stretch;
  }

  .jds-afn:not([data-layout]) .jds-afn-link {
    flex-direction: column;
    gap: 0.125rem;
    inline-size: 100%;
    min-block-size: 3rem;
    min-inline-size: 2.75rem;
    padding-inline: 0.125rem;
    padding-block: 0.25rem;
    border-radius: var(--ds-radius-badge);
    font-size: 0.6875rem;
  }

  .jds-afn:not([data-layout]) .jds-afn-link.is-active {
    background: transparent;
    color: var(--foreground);
  }

  .jds-afn:not([data-layout]) .jds-afn-link.is-active::before {
    content: '';
    position: absolute;
    inset-block-start: -0.25rem;
    inset-inline: 22%;
    block-size: 2px;
    border-radius: 2px;
    background: var(--foreground);
  }

  .jds-afn:not([data-layout]) .jds-afn-link.is-primary {
    background: transparent;
    color: var(--foreground);
  }

  .jds-afn:not([data-layout]) .jds-afn-link.is-primary .is-primary-pill {
    min-inline-size: 2.375rem;
    min-block-size: 1.875rem;
    padding-inline: 0.5rem;
    border-radius: var(--ds-radius-control);
    background: var(--primary);
    color: var(--primary-foreground);
  }

  .jds-afn:not([data-layout]) .jds-afn-link.is-primary:not(:has(.is-primary-pill)) {
    background: var(--primary);
    color: var(--primary-foreground);
  }

  .jds-afn:not([data-layout]) .jds-afn-badge {
    position: absolute;
    inset-block-start: 0.1875rem;
    inset-inline-end: 0.375rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .jds-afn-link {
    transition: none;
  }
}

@media (forced-colors: active) {
  .jds-afn {
    border-block-start: 1px solid CanvasText;
  }

  .jds-afn-link.is-active {
    outline: 2px solid Highlight;
    outline-offset: -2px;
  }

  .jds-afn-link.is-active::before {
    background: Highlight;
  }
}
</style>
