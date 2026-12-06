import { copyFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

await mkdir('storybook-static/licenses', { recursive: true })
for (const name of ['Pretendard-JP-OFL.txt', 'shadcn-ui-MIT.txt', 'Material-Symbols-Apache-2.0.txt']) {
  await copyFile(join('licenses', name), join('storybook-static/licenses', name))
}
