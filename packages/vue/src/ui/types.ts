export type BadgeTone = 'neutral' | 'success' | 'info' | 'warning' | 'danger'
export type AvatarSize = 'sm' | 'md' | 'lg'
export interface AvatarProps { name: string; src?: string; initials?: string; size?: AvatarSize }
export interface AvatarGroupProps {
  people: readonly (Omit<AvatarProps, 'size'> & { id: string })[]
  label: string
  overflowLabel: (count: number) => string
  limit?: number
  size?: AvatarSize
}
export const avatarSizes = { sm: 'size-7 text-xs', md: 'size-9 text-sm', lg: 'size-12 text-base' }
export interface DropdownMenuItem { id: string; label: string; onSelect: () => void; disabled?: boolean; destructive?: boolean; checked?: boolean }
export interface TooltipProps {
  content: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  delayDuration?: number
}
