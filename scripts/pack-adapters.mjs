import { execFileSync } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const destination = fileURLToPath(new URL('../artifacts/adapters/', import.meta.url))
await mkdir(destination, { recursive: true })
for (const adapter of ['styles', 'vue']) {
  execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', destination], {
    cwd: new URL('../packages/' + adapter + '/', import.meta.url), stdio: 'inherit',
  })
}
