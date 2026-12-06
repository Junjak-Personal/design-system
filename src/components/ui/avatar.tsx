import { useState } from 'react'
import { Icon } from '@iconify/react'
import person from '@iconify-icons/material-symbols/person-outline'
import { cn } from '../../lib/utils'

const sizes = { sm: 'size-7 text-xs', md: 'size-9 text-sm', lg: 'size-12 text-base' } as const

export type AvatarProps = {
  name: string
  src?: string
  initials?: string
  size?: keyof typeof sizes
  className?: string
}

function nameInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  // One unspaced name uses a single grapheme, including combined accents and emoji.
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  const firstLetter = (word: string) => segmenter.segment(word)[Symbol.iterator]().next().value?.segment ?? ''
  return (firstLetter(parts[0] ?? '') + (parts.length > 1 ? firstLetter(parts.at(-1) ?? '') : '')).toLocaleUpperCase()
}

function ProfileImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? null : <img alt="" src={src} onError={() => setFailed(true)}
    className="absolute inset-0 size-full rounded-full bg-muted object-cover" />
}

export function Avatar({ name, src, initials, size = 'md', className }: AvatarProps) {
  const letters = initials ?? nameInitials(name)
  return <span role="img" aria-label={name}
    className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary font-semibold text-secondary-foreground', sizes[size], className)}>
    <span aria-hidden="true">{letters || <Icon icon={person} aria-hidden="true" />}</span>
    {src && <ProfileImage key={src} src={src} />}
  </span>
}

export type AvatarGroupProps = {
  people: readonly (Pick<AvatarProps, 'name' | 'src' | 'initials'> & { id: string })[]
  label: string
  overflowLabel: (count: number) => string
  limit?: number
  size?: AvatarProps['size']
  className?: string
}

export function AvatarGroup({ people, label, overflowLabel, limit = 4, size = 'md', className }: AvatarGroupProps) {
  if (people.length === 0) return null
  const visible = people.slice(0, Math.max(0, Math.trunc(limit)))
  const overflow = people.slice(visible.length)
  return <ul aria-label={label} className={cn('isolate flex items-center ps-1.5', className)}>
    {visible.map(({ id, ...avatar }) => <li key={id} className="-ms-1.5 flex">
      <Avatar {...avatar} size={size} className="ring-2 ring-background" />
    </li>)}
    {overflow.length > 0 && <li className={cn('-ms-1.5 inline-flex shrink-0 items-center justify-center rounded-full border bg-card px-1 font-semibold text-foreground tabular-nums ring-2 ring-background', sizes[size], 'w-auto min-w-max aspect-square')}>
      <span aria-hidden="true">+{overflow.length}</span>
      <span className="sr-only">{overflowLabel(overflow.length)} · {overflow.map(({ name }) => name).join(', ')}</span>
    </li>}
  </ul>
}
