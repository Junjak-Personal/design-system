import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { createServer } from 'vite'

test('React and Vue package consumers share selection and date/time behavior after hydration', async t => {
  const root = fileURLToPath(new URL('../packages/vue/', import.meta.url))
  const server = await createServer({
    root, configFile: root + 'vite.config.ts', logLevel: 'error',
    resolve: { dedupe: ['react', 'react-dom', 'vue'] },
    optimizeDeps: { entries: ['tests/contracts/client.ts'] },
    server: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'form-contract-consumer',
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          if (!['/react', '/vue'].includes(req.url)) return next()
          try {
            const { render } = await vite.ssrLoadModule('/tests/contracts/ssr.ts')
            const html = await render(req.url)
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end('<!doctype html><html lang="en"><div id="app">' + html + '</div><script type="module" src="/tests/contracts/client.ts"></script></html>')
          } catch (error) { next(error) }
        })
      },
    }],
  })
  t.after(() => server.close())
  await server.listen()
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const serverZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const timezoneId = serverZone === 'America/Los_Angeles' ? 'Asia/Seoul' : 'America/Los_Angeles'
  for (const framework of ['react', 'vue']) await t.test(framework, async () => {
    const page = await browser.newPage({ timezoneId })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (/hydrat|mismatch/i.test(message.text()) && ['error', 'warning'].includes(message.type())) errors.push(message.text()) })
    try {
      const url = new URL(framework, server.resolvedUrls.local[0]).href
      const html = await (await fetch(url)).text()
      assert.match(html, /2025-07-19T00:05/)
      assert.match(html, /2025-07-19<\/span>/)
      await page.goto(url)
      assert.equal(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone), timezoneId)
      const radio = name => page.getByRole('radio', { name, exact: true })
      const button = name => page.getByRole('button', { name, exact: true })
      const out = id => page.locator('#' + id).textContent()
      assert.equal(await radio('Food').isChecked(), true)
      await radio('Food').press('ArrowRight')
      assert.equal(await radio('Transit').isChecked(), true)
      await radio('Transit').press('Space')
      assert.equal(await out('choices'), '1')
      await button('Reset').click()
      assert.equal(await page.locator('input[type=radio]:checked').count(), 0)
      assert.equal(await out('choices'), '1')
      assert.equal(await page.getByTestId('date-day-open').innerText(), '2025-07-19')
      const edit = button('Edit')
      const day = page.getByLabel('Date', { exact: true })
      const clock = page.getByLabel('Time', { exact: true })
      async function checkClosed(count) {
        await page.getByRole('dialog').waitFor({ state: 'hidden' })
        await page.waitForFunction(() => document.activeElement?.textContent === 'Edit')
        await page.waitForFunction(expected => document.querySelector('#closes')?.textContent === String(expected), count)
      }
      for (const [index, dismiss] of ['Cancel', 'Escape', 'Close'].entries()) {
        await edit.click()
        assert.equal(await day.inputValue(), '2025-07-19')
        assert.equal(await clock.inputValue(), '00:05')
        await day.fill('2025-07-20')
        await clock.fill('23:55')
        if (dismiss === 'Escape') await page.keyboard.press('Escape')
        else await button(dismiss).click()
        await checkClosed(index + 1)
        assert.equal(await out('commits'), '0')
        assert.equal(await out('committed'), '2025-07-19T00:05')
      }
      await edit.click()
      await clock.fill('')
      assert.equal(await button('Apply').isDisabled(), true)
      await clock.fill('23:55')
      await button('Apply').click()
      await checkClosed(4)
      assert.equal(await out('commits'), '1')
      assert.equal(await out('committed'), '2025-07-19T23:55')
      await edit.click()
      assert.equal(await clock.inputValue(), '23:55')
      await button('Apply').click()
      await checkClosed(5)
      assert.equal(await out('commits'), '2')
      await button('Load record').click()
      await edit.click()
      assert.equal(await day.inputValue(), '2026-01-01')
      assert.equal(await clock.inputValue(), '08:30')
      await button('Cancel').click()
      await checkClosed(6)
      assert.equal(await out('commits'), '2')
      assert.deepEqual(errors, [])
    } finally { await page.close() }
  })
})
