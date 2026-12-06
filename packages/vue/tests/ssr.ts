import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { loadFixture } from './fixtures'

export async function render(path: string) {
  return renderToString(createSSRApp(await loadFixture(path)))
}
