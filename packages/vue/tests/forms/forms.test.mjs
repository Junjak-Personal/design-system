import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'

test('Vue form controls hydrate, preserve drafts and submit named values', async t => {
  const root = fileURLToPath(new URL('../../', import.meta.url))
  const server = await createServer({
    root, configFile: root + 'vite.config.ts', logLevel: 'error',
    // The fixture serves HTML through middleware, so Vite cannot discover its client entry from disk.
    optimizeDeps: { entries: ['tests/forms/client.ts'] },
    resolve: { dedupe: ['vue'] },
    server: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'vue-form-fixture',
      configureServer(vite) {
        vite.middlewares.use(async (request, response, next) => {
          if (request.url !== '/') return next()
          try {
            const { render } = await vite.ssrLoadModule('/tests/forms/ssr.ts')
            const html = await render()
            response.setHeader('Content-Type', 'text/html; charset=utf-8')
            response.end('<!DOCTYPE html><html lang="ko"><main id="app">' + html + '</main><script type="module" src="/tests/forms/client.ts"></script></html>')
          } catch (error) { next(error) }
        })
      },
    }],
  })
  t.after(() => server.close())
  await server.listen()
  const url = server.resolvedUrls.local[0]
  assert.match(await (await fetch(url)).text(), /name="date"/)
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (/hydration.*mismatch/i.test(msg.text())) errors.push(msg.text()) })
  await page.goto(url)
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__, undefined, { timeout: 30000 })
  const testId = id => page.getByTestId(id)
  const values = name => page.locator('#choices').evaluate((form, key) => new FormData(form).getAll(key), name)

  await testId('search-query-input').fill('  Vue  ')
  assert.equal(await page.locator('#applied').textContent(), 'initial')
  await testId('search-query-input').press('Enter')
  assert.equal(await page.locator('#applied').textContent(), 'Vue')
  await testId('search-query-reset').click()
  assert.equal(await page.locator('#applied').textContent(), '')

  assert.deepEqual(await values('section'), ['a'])
  assert.equal(await testId('fixture-section-changes').textContent(), '0')
  await testId('form-section-select-0').focus()
  await page.keyboard.press('ArrowRight')
  assert.deepEqual(await values('section'), ['b'])
  assert.equal(await testId('form-section-select-2').isChecked(), true)
  assert.equal(await testId('fixture-section-changes').textContent(), '1')
  await testId('form-section-select-2').press('Space')
  await testId('fixture-section-reset').click()
  assert.deepEqual(await values('section'), ['a'])
  assert.equal(await testId('fixture-section-changes').textContent(), '1')
  const combo = testId('combobox-list-toggle')
  await combo.focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  assert.equal(await combo.getAttribute('aria-activedescendant'), await testId('combobox-option-select-2').getAttribute('id'))
  assert.deepEqual(await values('book'), [''])
  await page.keyboard.press('Escape')
  assert.deepEqual(await values('book'), [''])
  await page.keyboard.press('b')
  await page.keyboard.press('Enter')
  assert.deepEqual(await values('book'), ['b'])
  await testId('fixture-choice-reset').click()
  assert.equal((await combo.innerText()).trim(), 'Pick')
  await combo.click()
  await page.getByRole('heading', { name: 'Form fixture' }).click()
  assert.equal(await combo.getAttribute('aria-expanded'), 'false')
  await combo.click()
  await testId('combobox-option-select-2').click()
  assert.deepEqual(await values('book'), ['b'])
  await testId('checkbox-flags-all').check()
  assert.deepEqual(await values('flags'), ['a','b'])
  await testId('checkbox-flags-all').uncheck()
  assert.equal(await testId('checkbox-flags-select-1').isChecked(), true)

  await testId('date-date-open').click()
  await testId('date-date-choose-year').click()
  await testId('date-date-year-2026').click()
  await testId('date-date-month-5').click()
  await testId('date-date-select-2026-05-22').click()
  assert.deepEqual(await values('date'), ['2026-05-22'])
  await testId('date-trip-open').click()
  await testId('date-trip-select-2026-05-18').click()
  await testId('date-trip-select-2026-05-15').click()
  assert.deepEqual(await values('trip-start'), ['2026-05-15'])
  assert.deepEqual(await values('trip-end'), ['2026-05-18'])
  await testId('date-week-open').click()
  await testId('date-week-select-2026-05-20').click()
  assert.deepEqual(await values('week'), ['2026-W21'])
  await testId('time-time-open').click()
  await testId('time-time-hour').selectOption('13')
  await testId('time-time-minute').selectOption('05')
  assert.equal(await testId('time-time-apply').isDisabled(), true)
  await testId('time-time-minute').selectOption('15')
  await testId('time-time-cancel').click()
  assert.deepEqual(await values('time'), ['09:00'])
  await testId('time-time-open').click()
  await testId('time-time-hour').selectOption('14')
  await testId('time-time-apply').click()
  assert.deepEqual(await values('time'), ['14:00'])

  await testId('tags-draft-input').fill(' SeOul ')
  await testId('tags-draft-input').press('Enter')
  await testId('tags-draft-input').fill('seoul')
  await testId('tags-draft-add').click()
  assert.deepEqual(await values('tags'), ['SeOul'])
  assert.equal(await testId('tags-draft-input').getAttribute('aria-invalid'), 'true')
  await testId('tags-item-remove-0').click()
  assert.deepEqual(await values('tags'), [])
  await testId('number-step-increase').click()
  assert.deepEqual(await values('step'), ['0.75'])
  await testId('form-secret-reveal').click()
  assert.equal(await testId('form-secret-input').getAttribute('type'), 'text')
  await testId('form-pin-input').fill('１２x３４５')
  assert.deepEqual(await values('pin'), ['1234'])
  await testId('form-color-swatch-0').click()
  assert.deepEqual(await values('color'), ['#aabbcc'])
  const selectedTaste = page.getByRole('radio', {name:'Body 2 · Aroma 4'})
  assert.equal(await selectedTaste.isChecked(), true)
  await selectedTaste.press('ArrowDown')
  const below = page.getByRole('radio', {name:'Body 2 · Aroma 3'})
  assert.equal(await below.isChecked(), true)
  await below.press('ArrowRight')
  assert.deepEqual(await values('taste'), ['3,3'])

  assert.deepEqual(errors, [])
})
