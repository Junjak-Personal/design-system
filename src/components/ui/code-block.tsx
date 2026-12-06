import { useId } from 'react'
import { CopyButton } from './copy-button'

export function CodeBlock({ title, code, language }: { title: string; code: string; language?: string }) {
  const titleId = useId()
  return <section className="min-w-0 rounded-lg border bg-card">
    <header className="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3">
      <h2 id={titleId} className="font-semibold">{title}</h2>
      <CopyButton text={code} size="sm" />
    </header>
    <pre tabIndex={0} aria-labelledby={titleId} data-testid="code-block-scroll"
      className="max-w-full overflow-x-auto rounded-b-lg bg-secondary p-4 text-sm leading-relaxed">
      <code data-language={language}>{code}</code>
    </pre>
  </section>
}
