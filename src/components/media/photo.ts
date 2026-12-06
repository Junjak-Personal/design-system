export interface PhotoSource {
  src: string
  alt: string
  width?: number
  height?: number
  srcSet?: string
  sizes?: string
}

export interface GalleryPhoto extends PhotoSource {
  id: string | number
  caption?: string
}

export interface PhotoTileProps extends PhotoSource {
  ordinal?: number
  representativeLabel?: string
  coverLabel?: string
  caption?: string
}

export type PhotoDirection = -1 | 1

export interface PhotoLightboxProps {
  photos: readonly GalleryPhoto[]
  title: string
  previousGroupLabel?: string
  nextGroupLabel?: string
}

export const photoCopy = {
  ko: { close: '닫기', previous: '이전 사진', next: '다음 사진', unavailable: '사진을 불러오지 못했어요', empty: '표시할 사진이 없어요' },
  en: { close: 'Close', previous: 'Previous photo', next: 'Next photo', unavailable: 'Photo unavailable', empty: 'No photos to display' },
  ja: { close: '閉じる', previous: '前の写真', next: '次の写真', unavailable: '写真を読み込めませんでした', empty: '表示する写真がありません' },
}

export function galleryStep(index: number | null, count: number, direction: PhotoDirection, groupLabel?: string) {
  if (index === null || index < 0 || index >= count || !Number.isInteger(index)) return
  const target = index + direction
  if (target >= 0 && target < count) return { kind: 'photo', index: target } as const
  if (groupLabel) return { kind: 'group', label: groupLabel } as const
}

export function photoArrow(event: KeyboardEvent) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.target instanceof Element && event.target.closest('input, select, textarea, [contenteditable="true"], [role="slider"]')) return
  if (event.key === 'ArrowLeft') return -1
  if (event.key === 'ArrowRight') return 1
}

type GalleryTouches = ArrayLike<Pick<Touch, 'identifier' | 'clientX' | 'clientY'>>

export function swipeStart(touches: GalleryTouches) {
  if (touches.length !== 1) return null
  const { identifier, clientX, clientY } = touches[0]
  return { identifier, clientX, clientY }
}

export function swipeDirection(start: ReturnType<typeof swipeStart>, touches: GalleryTouches) {
  if (!start || touches.length !== 1 || touches[0].identifier !== start.identifier) return
  const dx = touches[0].clientX - start.clientX
  const dy = touches[0].clientY - start.clientY
  if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.5) return dx < 0 ? 1 : -1
}
