<script setup lang="ts">
import { computed, ref } from 'vue'
import DesignTheme from '../../src/DesignTheme.vue'
import {
  AdaptiveFooterNav,
  AuthCard,
  AuthLayout,
  Button,
  DangerZoneSection,
  LegalDocumentLayout,
  PrefixedTextField,
  StorageMeter,
  type FooterNavItem,
} from '../../src/index'

const activeTab = ref('home')
const selectedLog = ref<string[]>([])
const customBreakpoint = ref<number | undefined>(undefined)

const navItems = computed<FooterNavItem[]>(() => [
  { id: 'home', label: 'Home', active: activeTab.value === 'home' },
  { id: 'library', label: 'Library', active: activeTab.value === 'library' },
  { id: 'create', label: 'Create', emphasis: 'primary', active: activeTab.value === 'create' },
  { id: 'inbox', label: 'Inbox', badge: 3, active: activeTab.value === 'inbox' },
  { id: 'profile', label: 'Profile', active: activeTab.value === 'profile' },
])

function handleNavSelect(item: FooterNavItem) {
  activeTab.value = item.id
  selectedLog.value.push(item.id)
}

const handle = ref('traveler')
const handleError = ref<string | undefined>(undefined)
const handleDisabled = ref(false)

const usedBytes = ref(512 * 1024 * 1024)
const quotaBytes = ref(1024 * 1024 * 1024)

const dangerClicks = ref(0)
</script>

<template>
  <DesignTheme locale="en" appearance="dark">
    <div class="fixture-root">
      <AuthLayout>
        <AuthCard
          title="Sign in"
          subtitle="Access your workspace and settings."
          eyebrow="ACCOUNT"
          oauth-divider-label="or continue with email"
        >
          <template #brand>
            <span data-testid="auth-brand">Acme Studio</span>
          </template>
          <template #oauth>
            <Button variant="outline" data-testid="auth-oauth-btn">Continue with SSO</Button>
          </template>
          <PrefixedTextField
            v-model="handle"
            name="handle"
            prefix="@"
            label="Public handle"
            hint="Lowercase letters, numbers, and hyphens only."
            :error="handleError"
            :disabled="handleDisabled"
            :maxlength="30"
            autocomplete="username"
            placeholder="your-handle"
          />
          <div class="controls">
            <button type="button" data-testid="toggle-handle-error" @click="handleError = handleError ? undefined : 'Handle is already taken.'">
              Toggle error
            </button>
            <button type="button" data-testid="toggle-handle-disabled" @click="handleDisabled = !handleDisabled">
              Toggle disabled
            </button>
          </div>
          <template #footer>
            <span data-testid="auth-footer-note">Need an account? Create one.</span>
          </template>
        </AuthCard>
      </AuthLayout>

      <section class="fixture-block">
        <StorageMeter
          :used="usedBytes"
          :quota="quotaBytes"
          label="Media storage"
          description="Includes full-size uploads and thumbnails."
          test-prefix="bytes-meter"
        />
        <StorageMeter
          :used="42"
          :quota="100"
          format="number"
          unit="projects"
          label="Project quota"
          test-prefix="count-meter"
        />
        <StorageMeter
          :used="50"
          :quota="0"
          aria-label="Zero quota meter"
          test-prefix="zero-meter"
        />
        <div class="controls">
          <button type="button" data-testid="meter-warning" @click="usedBytes = Math.round(quotaBytes * 0.85)">
            Set warning
          </button>
          <button type="button" data-testid="meter-danger" @click="usedBytes = Math.round(quotaBytes * 0.98)">
            Set danger
          </button>
          <button type="button" data-testid="meter-over" @click="usedBytes = Math.round(quotaBytes * 1.4)">
            Set over
          </button>
        </div>
      </section>

      <section class="fixture-block">
        <DangerZoneSection
          title="Delete account"
          eyebrow="DANGER ZONE"
          description="Permanently remove your account and associated data. This action cannot be undone."
          test-prefix="account-danger"
        >
          <p data-testid="danger-body">Recent authentication is required before deletion.</p>
          <template #actions>
            <Button variant="destructive" data-testid="danger-confirm-btn" @click="dangerClicks += 1">
              Delete permanently
            </Button>
          </template>
        </DangerZoneSection>
        <output data-testid="danger-clicks">{{ dangerClicks }}</output>
      </section>

      <LegalDocumentLayout
        title="Privacy Policy"
        subtitle="How we handle and protect personal information."
        updated-at="December 22, 2026"
        updated-at-label="Effective date"
        updated-at-datetime="2026-12-22"
        toc-label="Policy sections"
        test-prefix="privacy-doc"
      >
        <template #header-leading>
          <a href="#top" data-testid="legal-back">Back</a>
        </template>
        <template #header-trailing>
          <a href="#terms" data-testid="legal-sibling">Terms of Service</a>
        </template>
        <template #toc>
          <ul>
            <li><a href="#collect">1. Information collected</a></li>
            <li><a href="#delete">2. Account deletion</a></li>
          </ul>
        </template>
        <section id="collect">
          <h2>1. Information collected</h2>
          <p>We collect only the details required to provide the service.</p>
        </section>
        <section id="delete">
          <h2>2. Account deletion</h2>
          <p>You may delete your account at any time from settings.</p>
        </section>
        <template #footer>
          <p>Contact support for privacy inquiries.</p>
        </template>
      </LegalDocumentLayout>

      <div class="controls">
        <button type="button" data-testid="set-bp-600" @click="customBreakpoint = 600">
          Set breakpoint 600
        </button>
        <button type="button" data-testid="clear-bp" @click="customBreakpoint = undefined">
          Reset breakpoint
        </button>
        <output data-testid="nav-selected">{{ selectedLog.join(',') }}</output>
      </div>

      <AdaptiveFooterNav
        :items="navItems"
        nav-label="Main navigation"
        :breakpoint="customBreakpoint"
        height-css-var="--nav-h"
        test-prefix="main-nav"
        @select="handleNavSelect"
      >
        <template #leading>
          <span data-testid="nav-leading">Workspace Footer</span>
        </template>
        <template #icon="{ item }">
          <span class="icon-dot">{{ item.label.slice(0, 1) }}</span>
        </template>
        <template #trailing>
          <span data-testid="nav-trailing">v1.0</span>
        </template>
      </AdaptiveFooterNav>
    </div>
  </DesignTheme>
</template>

<style scoped>
.fixture-root {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding-block-end: 5rem;
}

.fixture-block {
  max-inline-size: 40rem;
  inline-size: 100%;
  margin-inline: auto;
  padding-inline: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.icon-dot {
  display: inline-grid;
  place-items: center;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  font-size: 0.75rem;
  font-weight: 700;
}
</style>
