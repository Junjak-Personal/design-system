import assert from 'node:assert/strict'

export async function verifyUi(page) {
  const result = page.getByTestId('ui-total-read')
  await page.getByRole('tab', { name: 'First' }).press('ArrowRight')
  await page.waitForFunction(() => document.querySelector('[role="tab"][aria-selected="true"]')?.textContent === 'Second')

  const menu = page.getByRole('button', { name: 'Actions', exact: true })
  await menu.press('ArrowDown')
  await page.getByRole('menuitem', { name: 'Add one' }).waitFor()
  await page.keyboard.press('Enter')
  assert.equal(await result.textContent(), '1')

  await page.getByRole('button', { name: 'Commands' }).click()
  const search = page.getByRole('searchbox')
  await search.fill('save')
  assert.equal(await page.getByTestId('command-result-open-1').count(), 1)
  await search.press('Enter')
  assert.equal(await page.getByTestId('command-result-open-1').count(), 0)
  await search.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.equal(await result.textContent(), '2')

  const remove = page.getByRole('button', { name: 'Remove' })
  await remove.click()
  await page.getByRole('alertdialog', { name: 'Delete file?' }).waitFor()
  assert.equal(await page.evaluate(() => document.activeElement?.textContent.trim()), 'Cancel')
  await page.keyboard.press('Escape')
  await page.getByRole('alertdialog').waitFor({ state: 'hidden' })
  assert.equal(await remove.evaluate(el => el === document.activeElement), true)

  await page.getByRole('button', { name: 'Saving' }).dispatchEvent('click')
  assert.equal(await result.textContent(), '2')
  await page.getByRole('button', { name: 'Report status' }).click()
  assert.equal(await page.locator('[data-feedback-region="message"] [data-feedback-type="success"]').textContent(), 'Done')
  await page.getByRole('button', { name: 'Read', exact: true }).click()
  assert.equal(await result.textContent(), '3')
  await page.getByRole('button', { name: 'Dismiss · Done' }).click()
  assert.equal(await page.locator('[data-feedback-type]').count(), 0)
}
