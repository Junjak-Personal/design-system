import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import { userEvent, waitFor, within } from 'storybook/test'
import { PhotoImage, PhotoTile, PhotoLightbox } from './index'

const source = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
const photos = [{ id: 1, src: source, alt: 'Lake' }, { id: 2, src: source, alt: 'River' }]
let host: HTMLDivElement
let root: ReturnType<typeof createRoot>
beforeEach(() => { host = document.createElement('div'); document.body.append(host); root = createRoot(host) })
afterEach(() => { root.unmount(); host.remove() })

test('gallery opens from a tile, moves once per arrow, hands off the boundary and restores focus', async () => {
  const transfer = vi.fn()
  function Gallery() {
    const [index, setIndex] = useState<number | null>(null)
    return <>
      <button onClick={() => setIndex(0)}><PhotoTile {...photos[0]} ordinal={1} coverLabel="Cover" /></button>
      <PhotoLightbox photos={photos} title="Gallery" index={index} onIndexChange={setIndex} nextGroupLabel="Next location" onGroupStep={transfer} />
    </>
  }
  root.render(<Gallery />)
  const page = within(host)
  const trigger = await page.findByRole('button', { name: /Cover/ })
  await userEvent.click(trigger)
  const dialog = within(await page.findByRole('dialog', { name: 'Gallery' }))
  await dialog.findByRole('img', { name: 'Lake' })
  await userEvent.keyboard('{ArrowLeft}{ArrowRight}')
  await dialog.findByRole('img', { name: 'River' })
  await userEvent.click(dialog.getByRole('button', { name: 'Next location' }))
  expect(transfer).toHaveBeenCalledExactlyOnceWith(1)
  await userEvent.click(dialog.getByRole('button', { name: '닫기' }))
  await waitFor(() => expect(page.queryByRole('dialog')).toBeNull())
  expect(document.activeElement).toBe(trigger)
})

test('a failed image recovers when the source changes', async () => {
  root.render(<PhotoImage src="data:image/gif;base64,AAAA" alt="Photo" loading="eager" />)
  await waitFor(() => expect(host.querySelector('[data-status="error"]')).toBeTruthy())
  root.render(<PhotoImage src={source} alt="Photo" loading="eager" />)
  await waitFor(() => expect(host.querySelector('[data-status="ready"]')).toBeTruthy())
  expect(within(host).getByRole('img', { name: 'Photo' })).toBeTruthy()
})
