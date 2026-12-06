import assert from 'node:assert/strict'
import { verifyUi } from '../packages/vue/tests/ui/assertions.mjs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

test('Vue hydrates scoped forms, keyboard controls, the data grid, motion and charts', async t => {
  const root = fileURLToPath(new URL('../packages/vue/', import.meta.url))
  const cacheDir = await mkdtemp(join(tmpdir(), 'jds-vue-vite-'))
  const server = await createServer({
    cacheDir, resolve: { dedupe: ['vue'] },
    optimizeDeps: { include: ['vue', 'reka-ui', '@iconify/vue', '@internationalized/date', 'class-variance-authority', '@visactor/vtable', 'echarts'] },
    root, configFile: root + 'vite.config.ts', logLevel: 'error',
    server: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'vue-hydration-fixture',
      configureServer(vite) {
        vite.middlewares.use(async (request, response, next) => {
          if (!['/', '/ui', '/data'].includes(request.url)) return next()
          try {
            const { render } = await vite.ssrLoadModule('/tests/ssr.ts')
            const html = await render(request.url)
            response.setHeader('Content-Type', 'text/html; charset=utf-8')
            response.end('<!doctype html><html lang="ko"><meta name="viewport" content="width=device-width"><div id="app">' +
              html + '</div><script type="module" src="/tests/client.ts"></script></html>')
          } catch (error) { next(error) }
        })
      },
    }],
  })
  t.after(async () => { await server.close(); await rm(cacheDir, { recursive: true, force: true }) })
  await server.listen()
  const url = server.resolvedUrls.local[0]
  const html = await (await fetch(url)).text()
  assert.match(html, /2025-07-19T14:30/)
  assert.match(html, /type="radio"/)
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 390, height: 800 } })
  const errors = []
  page.on('pageerror', error => errors.push(page.url() + ' ' + error.stack))
  page.on('console', message => { if (/hydration.*mismatch/i.test(message.text())) errors.push(message.text()) })
  await page.goto(url)
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__)
  const food = page.getByRole('radio', { name: '식비' })
  assert.ok(await food.isChecked())
  await food.press('ArrowRight')
  assert.ok(await page.getByRole('radio', { name: '교통' }).isChecked())
  const filter = page.getByRole('button', { name: '식비만' })
  await filter.click()
  assert.equal(await filter.getAttribute('aria-pressed'), 'true')
  assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).getPropertyValue('--ds-icon-target')), '')

  const trigger = page.getByRole('button', { name: '일시 변경' })
  const dialog = page.getByRole('dialog', { name: '소비 일시' })
  const time = page.getByLabel('시간', { exact: true })
  const committed = page.locator('#committed')
  await trigger.click()
  assert.equal(await dialog.evaluate(el => el.closest('#portals')?.id), 'portals')
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).colorScheme), 'dark')
  await time.fill('10:15')
  await page.getByRole('button', { name: '취소' }).click()
  await page.waitForFunction(() => document.activeElement?.dataset.testid === 'expense-datetime-open')
  assert.equal(await committed.textContent(), '2025-07-19T14:30')
  await trigger.click()
  assert.equal(await time.inputValue(), '14:30')
  await time.fill('17:45')
  await page.getByRole('button', { name: '적용' }).click()
  assert.equal(await committed.textContent(), '2025-07-19T17:45')
  await trigger.click()
  await page.getByLabel('날짜', { exact: true }).fill('2025-07-20')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await committed.textContent(), '2025-07-19T17:45')
  await page.goto(new URL('/ui', url).href)
  await page.waitForFunction(() => document.querySelector('#app')?.__vue_app__)
  await verifyUi(page)
  const dataUrl = new URL('/data', url).href
  const tableHtml = await (await fetch(dataUrl)).text()
  assert.match(tableHtml, /Rose/)
  assert.match(tableHtml, /<caption[^>]*>Totals<\/caption>/)
  await page.goto(dataUrl)
  await page.getByTestId('table-grid-view').waitFor()
  await page.getByTestId('table-view-toggle').click()
  await page.getByTestId('table-column-sort-value').click()
  assert.deepEqual(await page.locator('td').allTextContents(), ['1', '2'])
  await page.getByTestId('pagination-page-next').click()
  assert.deepEqual(await page.locator('td').allTextContents(), ['3'])
  await page.getByTestId('pagination-size-select').selectOption('1')
  assert.deepEqual(await page.locator('td').allTextContents(), ['1'])
  const chart = page.getByRole('img', { name: 'Totals chart' })
  await chart.locator('svg').waitFor()
  await page.getByTestId('chart-value-change').click()
  await chart.locator('text').filter({hasText: /^8$/}).first().waitFor()
  assert.equal(await page.getByTestId('data-count-read').locator('[aria-hidden]').textContent(), '8')
  await page.emulateMedia({ reducedMotion:'no-preference' })
  await page.getByTestId('marquee-motion-toggle').click()
  assert.equal(await page.getByTestId('marquee-motion-toggle').textContent(), 'Resume scrolling')
  const sample = page.locator('figure').filter({has:page.getByRole('img', {name:'Sake sample · Aroma'})})
  await sample.locator('svg').waitFor()
  const matrix = sample.getByRole('group', {name:'Sweetness and body'})
  assert.equal(await matrix.getByRole('radio').count(), 25)
  assert.equal(await matrix.locator('input:checked').count(), 0)
  await page.getByTestId('fixture-tasting-edit').click()
  assert.equal(await page.getByTestId('beer-hopAroma-score').inputValue(), '')
  assert.equal(await page.getByTestId('beer-bitterness-score').inputValue(), '0')
  await page.getByTestId('beer-hopAroma-score').selectOption('5')
  await page.getByTestId('whisky-finish-note').fill('Lingering smoke')
  await matrix.locator('[value="1,5"]').check()
  await matrix.locator('[value="1,5"]').press('ArrowDown')
  assert.equal(await matrix.locator('[value="1,4"]').isChecked(), true)
  assert.equal(await matrix.locator('output').textContent(), 'Sweet · Medium-full')
  await page.getByTestId('tasting-position-clear').click()
  assert.equal(await matrix.locator('input:checked').count(), 0)
  await matrix.locator('[value="5,1"]').check()
  await page.getByTestId('tasting-floral-score').selectOption('0')
  await page.getByTestId('tasting-floral-note').fill('Honeysuckle')
  await page.getByTestId('tasting-umami-score').selectOption('')
  const newAttribute = page.getByTestId('tasting-attribute-name')
  await newAttribute.fill('Jasmine')
  await newAttribute.press('Enter')
  await sample.getByRole('combobox', {name:'Jasmine', exact:true}).selectOption('4')
  await page.getByTestId('tasting-attribute-group').selectOption('palate')
  await newAttribute.fill('Salinity')
  await page.getByTestId('tasting-attribute-add').click()
  await sample.getByRole('combobox', {name:'Salinity', exact:true}).selectOption('1')
  await sample.getByRole('button',{name:'Remove Salinity', exact:true}).click()
  assert.equal(await sample.getByRole('combobox',{name:'Salinity', exact:true}).count(), 0)
  await newAttribute.fill('Salinity')
  await newAttribute.press('Enter')
  assert.equal(await sample.getByRole('combobox',{name:'Salinity', exact:true}).inputValue(), '1')
  await page.getByTestId('tasting-rice-remove').click()
  assert.equal(await page.getByTestId('tasting-rice-score').count(), 0)
  await page.getByTestId('fixture-tasting-edit').click()
  assert.equal(await matrix.locator('[value="5,1"]').isChecked(), true)
  assert.equal(await matrix.locator('[value="5,1"]').isDisabled(), true)
  assert.match(await page.getByRole('region',{name:'Whisky tasting sequence'}).innerText(), /Citrus[\s\S]*Lingering smoke/)
  assert.match(await page.getByRole('region',{name:'Hop aroma and bitterness'}).locator('[data-measure="hopAroma"]').innerText(), /5 \/ 5/)
  await page.getByTestId('tasting-details-toggle').click()
  assert.match(await sample.getByRole('listitem').filter({hasText:'Floral'}).innerText(), /Honeysuckle[\s\S]*0 \/ 5/)
  assert.match(await sample.getByRole('listitem').filter({hasText:'Jasmine'}).innerText(), /4 \/ 5/)
  assert.match(await sample.getByRole('listitem').filter({hasText:'Salinity'}).innerText(), /1 \/ 5/)
  assert.match(await sample.getByRole('listitem').filter({hasText:'Umami'}).innerText(), /Unrated/)
  assert.deepEqual(errors, [])
})
