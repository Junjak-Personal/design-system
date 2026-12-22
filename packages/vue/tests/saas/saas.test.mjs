import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { formatStorageBytes } from '../../dist/index.js'

test('formatStorageBytes formats edge cases and human-readable byte units', () => {
  assert.equal(formatStorageBytes(0), '0 B')
  assert.equal(formatStorageBytes(-100), '0 B')
  assert.equal(formatStorageBytes(Number.NaN), '0 B')
  assert.equal(formatStorageBytes(512), '512 B')
  assert.equal(formatStorageBytes(1536), '1.5 KB')
  assert.equal(formatStorageBytes(2.5 * 1024 * 1024), '2.5 MB')
  assert.equal(formatStorageBytes(1.25 * 1024 * 1024 * 1024), '1.25 GB')
  assert.equal(formatStorageBytes(2 * 1024 ** 4), '2.00 TB')
})

test('SaaS common Vue components render on SSR, hydrate cleanly, and satisfy a11y & responsive contracts', async t => {
  const root = fileURLToPath(new URL('../../', import.meta.url))
  const server = await createServer({
    root,
    configFile: root + 'vite.config.ts',
    logLevel: 'error',
    optimizeDeps: { entries: ['tests/saas/client.ts'] },
    resolve: { dedupe: ['vue'] },
    server: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'vue-saas-fixture',
      configureServer(vite) {
        vite.middlewares.use(async (request, response, next) => {
          if (request.url !== '/') return next()
          try {
            const { render } = await vite.ssrLoadModule('/tests/saas/ssr.ts')
            const html = await render()
            response.setHeader('Content-Type', 'text/html; charset=utf-8')
            response.end(
              '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><div id="app">' +
              html +
              '</div><script type="module" src="/tests/saas/client.ts"></script></html>',
            )
          } catch (error) { next(error) }
        })
      },
    }],
  })
  t.after(() => server.close())
  await server.listen()
  const url = server.resolvedUrls.local[0]

  // Verify SSR HTML before client hydration
  const html = await (await fetch(url)).text()
  assert.match(html, /data-slot="auth-layout"/)
  assert.match(html, /data-slot="auth-card"/)
  assert.match(html, /data-slot="prefixed-text-field"/)
  assert.match(html, /data-slot="storage-meter"/)
  assert.match(html, /data-slot="danger-zone-section"/)
  assert.match(html, /data-slot="legal-document-layout"/)
  assert.match(html, /data-slot="adaptive-footer-nav"/)
  assert.match(html, /aria-current="page"/)
  assert.match(html, /role="progressbar"/)

  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  page.setDefaultTimeout(8000)

  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {
    if (/hydration.*mismatch/i.test(msg.text())) errors.push(msg.text())
  })

  await page.goto(url)
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__, undefined, { timeout: 30000 })

  // 1. AuthCard & AuthLayout
  const authCard = page.locator('[data-slot="auth-card"]')
  assert.equal(await authCard.getByTestId('auth-brand').textContent(), 'Acme Studio')
  assert.equal(await authCard.getByRole('heading', { level: 1, name: 'Sign in' }).isVisible(), true)
  assert.match(await authCard.textContent(), /or continue with email/)
  assert.equal(await authCard.getByTestId('auth-oauth-btn').isVisible(), true)
  assert.equal(await authCard.getByTestId('auth-footer-note').isVisible(), true)
  const cardLabelledBy = await authCard.getAttribute('aria-labelledby')
  assert.ok(cardLabelledBy)
  assert.equal(await page.locator(`#${cardLabelledBy}`).textContent(), 'Sign in')

  // 2. PrefixedTextField
  const handleInput = page.getByLabel('Public handle')
  assert.equal(await handleInput.inputValue(), 'traveler')
  assert.equal(await handleInput.getAttribute('maxlength'), '30')
  assert.equal(await handleInput.getAttribute('autocomplete'), 'username')
  assert.equal(await handleInput.getAttribute('aria-invalid'), null)
  const initialDescribedBy = await handleInput.getAttribute('aria-describedby')
  assert.ok(initialDescribedBy && initialDescribedBy.endsWith('-hint'))

  // Clicking prefix focuses the input
  await page.locator('[data-slot="prefixed-text-field"] .jds-prefixed-prefix').click()
  assert.equal(await handleInput.evaluate(el => el === document.activeElement), true)

  await handleInput.fill('new-user')
  assert.equal(await handleInput.inputValue(), 'new-user')

  // Error toggles aria-invalid and appends error id to aria-describedby with role="alert"
  await page.getByTestId('toggle-handle-error').click()
  assert.equal(await handleInput.getAttribute('aria-invalid'), 'true')
  const errorDescribedBy = await handleInput.getAttribute('aria-describedby')
  assert.ok(errorDescribedBy && errorDescribedBy.includes('-hint') && errorDescribedBy.includes('-error'))
  assert.equal(await page.locator('[data-slot="prefixed-text-field"] [role="alert"]').textContent(), 'Handle is already taken.')

  // Disabled state
  await page.getByTestId('toggle-handle-disabled').click()
  assert.equal(await handleInput.isDisabled(), true)
  await page.getByTestId('toggle-handle-disabled').click()
  assert.equal(await handleInput.isDisabled(), false)

  // 3. StorageMeter
  const bytesBar = page.getByTestId('bytes-meter-bar')
  assert.equal(await bytesBar.getAttribute('role'), 'progressbar')
  assert.equal(await bytesBar.getAttribute('aria-valuenow'), '50')
  assert.equal(await bytesBar.getAttribute('aria-valuemin'), '0')
  assert.equal(await bytesBar.getAttribute('aria-valuemax'), '100')
  assert.equal(await bytesBar.getAttribute('data-status'), 'normal')
  assert.equal(await page.getByTestId('bytes-meter-values').textContent(), '512.0 MB / 1.00 GB')
  assert.equal(await page.getByTestId('bytes-meter-percent').textContent(), '50%')

  // Number format with unit
  assert.equal(await page.getByTestId('count-meter-values').textContent(), '42 projects / 100 projects')
  assert.equal(await page.getByTestId('count-meter-bar').getAttribute('aria-valuenow'), '42')

  // Zero quota safe fallback + aria-label
  const zeroBar = page.getByTestId('zero-meter-bar')
  assert.equal(await zeroBar.getAttribute('aria-label'), 'Zero quota meter')
  assert.equal(await zeroBar.getAttribute('aria-valuenow'), '0')

  // Warning & danger thresholds + over-quota clamping
  await page.getByTestId('meter-warning').click()
  assert.equal(await bytesBar.getAttribute('data-status'), 'warning')
  assert.equal(await bytesBar.getAttribute('aria-valuenow'), '85')

  await page.getByTestId('meter-danger').click()
  assert.equal(await bytesBar.getAttribute('data-status'), 'danger')
  assert.equal(await bytesBar.getAttribute('aria-valuenow'), '98')

  await page.getByTestId('meter-over').click()
  assert.equal(await bytesBar.getAttribute('data-status'), 'danger')
  assert.equal(await bytesBar.getAttribute('aria-valuenow'), '100')

  // 4. DangerZoneSection
  const dangerSection = page.getByTestId('account-danger')
  assert.equal(await dangerSection.getByRole('heading', { level: 2, name: 'Delete account' }).isVisible(), true)
  assert.equal(await dangerSection.getByTestId('danger-body').isVisible(), true)
  await dangerSection.getByTestId('danger-confirm-btn').click()
  assert.equal(await page.getByTestId('danger-clicks').textContent(), '1')

  // 5. LegalDocumentLayout
  const legalDoc = page.getByTestId('privacy-doc')
  assert.equal(await legalDoc.getByRole('heading', { level: 1, name: 'Privacy Policy' }).isVisible(), true)
  assert.equal(await legalDoc.getByTestId('privacy-doc-updated').textContent(), 'Effective date: December 22, 2026')
  assert.equal(await legalDoc.locator('time').getAttribute('datetime'), '2026-12-22')
  assert.equal(await legalDoc.getByRole('navigation', { name: 'Policy sections' }).isVisible(), true)
  assert.equal(await legalDoc.getByTestId('legal-back').isVisible(), true)
  assert.equal(await legalDoc.getByTestId('legal-sibling').isVisible(), true)
  assert.equal(await legalDoc.getByTestId('privacy-doc-footer').isVisible(), true)

  // 6. AdaptiveFooterNav — Desktop (>900px)
  const footerNav = page.getByTestId('main-nav')
  assert.equal(await footerNav.getByRole('navigation', { name: 'Main navigation' }).isVisible(), true)
  assert.equal(await footerNav.getByTestId('nav-leading').isVisible(), true)
  assert.equal(await footerNav.getByTestId('nav-trailing').isVisible(), true)
  assert.equal(await footerNav.getByTestId('main-nav-item-home').getAttribute('aria-current'), 'page')
  assert.equal(await footerNav.getByTestId('main-nav-badge-inbox').textContent(), '3')

  // ResizeObserver updates --nav-h on :root
  await page.waitForFunction(() => {
    const val = getComputedStyle(document.documentElement).getPropertyValue('--nav-h').trim()
    return val.endsWith('px') && Number.parseFloat(val) > 0
  })

  // Selecting an item updates active state & emits select
  await footerNav.getByTestId('main-nav-item-inbox').click()
  assert.equal(await footerNav.getByTestId('main-nav-item-inbox').getAttribute('aria-current'), 'page')
  assert.equal(await footerNav.getByTestId('main-nav-item-home').getAttribute('aria-current'), null)
  assert.equal(await page.getByTestId('nav-selected').textContent(), 'inbox')

  // AdaptiveFooterNav — Mobile (<=900px)
  await page.setViewportSize({ width: 390, height: 800 })
  assert.equal(await footerNav.getByTestId('nav-leading').isVisible(), false)
  assert.equal(await footerNav.getByTestId('nav-trailing').isVisible(), false)
  const mobilePosition = await footerNav.evaluate(el => getComputedStyle(el).position)
  assert.equal(mobilePosition, 'fixed')

  // Verify every tab meets >= 44x48px touch target
  for (const id of ['home', 'library', 'create', 'inbox', 'profile']) {
    const box = await footerNav.getByTestId(`main-nav-item-${id}`).boundingBox()
    assert.ok(box && box.width >= 44 && box.height >= 48, `Tab ${id} target too small: ${JSON.stringify(box)}`)
  }

  // Custom breakpoint (600px): 700px -> desktop, 500px -> mobile
  await page.setViewportSize({ width: 700, height: 800 })
  await page.getByTestId('set-bp-600').click()
  assert.equal(await footerNav.getAttribute('data-layout'), 'desktop')
  assert.equal(await footerNav.getByTestId('nav-leading').isVisible(), true)

  await page.setViewportSize({ width: 500, height: 800 })
  await page.waitForFunction(() => document.querySelector('[data-slot="adaptive-footer-nav"]')?.getAttribute('data-layout') === 'mobile')
  assert.equal(await footerNav.getByTestId('nav-leading').isVisible(), false)

  assert.deepEqual(errors, [])
})
