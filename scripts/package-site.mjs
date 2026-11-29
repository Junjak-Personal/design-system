import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, readFile, rename } from 'node:fs/promises'
import { basename, join } from 'node:path'

const { version } = JSON.parse(await readFile('package.json', 'utf8'))
const directory = 'storybook-static/packages'
await mkdir(directory, { recursive: true })
const packed = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', directory], { encoding: 'utf8' }))
const tarball = join(directory, 'design-system-' + version + '.tgz')
await rename(join(directory, basename(packed[0].filename)), tarball)
await mkdir('storybook-static/licenses', { recursive: true })
for (const name of ['Pretendard-JP-OFL.txt', 'shadcn-ui-MIT.txt', 'Material-Symbols-Apache-2.0.txt']) {
  await copyFile(join('licenses', name), join('storybook-static/licenses', name))
}
console.log(tarball)
