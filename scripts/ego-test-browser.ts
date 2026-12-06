import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { promisify } from 'node:util'
import { preview, PreviewBrowserProvider } from 'vite-plus/test/browser-preview'

const run = promisify(execFile)

/** Reuse Vitest's preview protocol, opening its runner in an agent-owned Ego Lite space. */
class EgoTestBrowser extends PreviewBrowserProvider {
  private readonly spaceName = JSON.stringify('j-ds Vitest ' + randomUUID())
  private started = false

  override isOpen() { return this.started }

  override async openPage(_sessionId: string, url: string) {
    await run('ego-browser', ['nodejs', '-e', `
      const space = await taskSpace(${this.spaceName})
      try { await space.page("p1").goto(${JSON.stringify(url)}) }
      catch (error) { await space.finish({ keep: [] }); throw error }
    `])
    this.started = true
  }

  override async close() {
    if (this.started) {
      await run('ego-browser', ['nodejs', '-e', `const space = await taskSpace(${this.spaceName}); await space.finish({ keep: [] })`])
      this.started = false
    }
  }
}

export function egoTestBrowser() {
  return { ...preview(), providerFactory: (project: ConstructorParameters<typeof PreviewBrowserProvider>[0]) => new EgoTestBrowser(project) }
}
