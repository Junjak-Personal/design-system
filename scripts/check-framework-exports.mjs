import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

// Use the Vue workspace's JS compiler API. The root uses the native TS compiler.
const ts = createRequire(new URL('../packages/vue/package.json', import.meta.url))('typescript')
const root = new URL('../', import.meta.url)
const vue = new URL('packages/vue/', root)
const manifest = async dir => JSON.parse(await readFile(new URL('package.json', dir), 'utf8'))
const [reactPkg, vuePkg] = await Promise.all([manifest(root), manifest(vue)])
for (const [key, reactEntry] of Object.entries(reactPkg.exports)) {
  const vueEntry = vuePkg.exports[key]
  assert.ok(vueEntry, 'Vue package lacks ' + key)
  if (!reactEntry.import) {
    await readFile(new URL(vueEntry.default, vue))
    continue
  }
  const reactModule = await import(new URL(reactEntry.import, root))
  const vueModule = await import(new URL(vueEntry.import, vue))
  const missing = Object.keys(reactModule).filter(name => !(name in vueModule))
  assert.deepEqual(missing, [], key + ' runtime exports')
  const files = [new URL(reactEntry.types, root), new URL(vueEntry.types, vue)].map(file => fileURLToPath(file))
  const program = ts.createProgram(files, { skipLibCheck: true, moduleResolution: ts.ModuleResolutionKind.Bundler })
  const checker = program.getTypeChecker()
  const [reactNames, vueNames] = files.map(file => checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file))).map(s => s.name))
  assert.deepEqual(reactNames.filter(name => !vueNames.includes(name)), [], key + ' declaration exports')
  console.log(key, Object.keys(reactModule).length, 'React runtime exports covered in Vue')
}
