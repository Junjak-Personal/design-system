import { mkdir, readFile, writeFile } from 'node:fs/promises'

// The React catalog installs its defaults globally. For embedded surfaces expose
// the same declarations on an explicit theme boundary, including portal roots.
const original = await readFile(new URL('../../src/styles/base-tokens.css', import.meta.url), 'utf8')
const scope = ':where([data-jds-theme])'
const declarations = original.trim().match(/^:root, \.ds-theme \{([^{}]*)\}$/)
if (!declarations) throw new Error('Expected one shared token block in base-tokens.css')
await mkdir(new URL('./dist/', import.meta.url), { recursive: true })
await writeFile(new URL('./dist/tokens.css', import.meta.url),
  scope + ' {' + declarations[1] + '}\n' +
  ':where([data-jds-theme="light"]) { color-scheme: light; }\n' +
  ':where([data-jds-theme="dark"]) { color-scheme: dark; }\n' +
  ':where([data-jds-theme="system"]) { color-scheme: light dark; }\n')
