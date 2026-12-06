import { useRef, type ReactNode } from 'react'
import { Icon } from '@iconify/react'
import left from '@iconify-icons/material-symbols/chevron-left'
import right from '@iconify-icons/material-symbols/chevron-right'
import { useLocale } from '../../locale'
import { AdaptiveDialog } from '../layout/adaptive-dialog'
import { Button } from '../ui/button'
import { galleryStep, photoArrow, photoCopy, swipeStart, swipeDirection, type GalleryPhoto, type PhotoDirection, type PhotoLightboxProps } from './photo'
import { PhotoImage } from './photo-image'
import styles from './photo.module.css'

export function PhotoLightbox({ photos, title, index, onIndexChange, previousGroupLabel, nextGroupLabel, onGroupStep, renderStage }:
  PhotoLightboxProps & {
    index: number | null
    onIndexChange: (index: number | null) => void
    onGroupStep?: (direction: PhotoDirection) => void
    renderStage?: (photo: GalleryPhoto, index: number) => ReactNode
  }) {
  const text = photoCopy[useLocale()]
  const gesture = useRef<ReturnType<typeof swipeStart>>(null)
  const photo = index === null ? undefined : photos[index]
  function step(direction: PhotoDirection) {
    return galleryStep(index, photos.length, direction, onGroupStep && (direction === -1 ? previousGroupLabel : nextGroupLabel))
  }
  function move(direction: PhotoDirection) {
    const target = step(direction)
    if (target?.kind === 'photo') onIndexChange(target.index)
    if (target?.kind === 'group') onGroupStep?.(direction)
  }
  return <div onKeyDown={event => {
    const direction = photoArrow(event.nativeEvent)
    if (direction && step(direction)) { event.preventDefault(); move(direction) }
  }}>
    <AdaptiveDialog open={index !== null} onOpenChange={open => { if (!open) onIndexChange(null) }} variant="dialog" title={title} closeLabel={text.close}
      footer={photo && index !== null && <>
        <span className={styles.count} role="status">{index + 1} / {photos.length}</span>
        {([-1, 1] as const).map(direction => {
          const target = step(direction)
          const label = target?.kind === 'group' ? target.label : direction === -1 ? text.previous : text.next
          return <Button key={direction} variant="outline" size="icon-touch" aria-disabled={!target} className="aria-disabled:opacity-40" aria-label={label} title={label}
            data-testid={'lightbox-photo-' + (direction === -1 ? 'previous' : 'next')} onClick={() => move(direction)}>
            <Icon icon={direction === -1 ? left : right} aria-hidden="true" />
          </Button>
        })}
      </>}>
      <figure className={styles.dialogStage} data-swipe={renderStage ? undefined : 'native'}
        onTouchStart={event => { gesture.current = renderStage ? null : swipeStart(event.touches) }}
        onTouchCancel={() => { gesture.current = null }}
        onTouchEnd={event => {
          const direction = swipeDirection(gesture.current, event.changedTouches)
          gesture.current = null
          if (direction && (window.visualViewport?.scale ?? 1) <= 1) move(direction)
        }}>
        {photo && index !== null ? <>
          {renderStage ? renderStage(photo, index) : <PhotoImage {...photo} loading="eager" />}
          {photo.caption && <figcaption>{photo.caption}</figcaption>}
        </> : index !== null && <p role="status">{text.empty}</p>}
      </figure>
    </AdaptiveDialog>
  </div>
}
