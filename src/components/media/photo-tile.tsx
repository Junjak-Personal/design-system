import type { ReactNode } from 'react'
import { Badge } from '../ui/badge'
import { PhotoImage } from './photo-image'
import type { PhotoTileProps } from './photo'
import styles from './photo.module.css'

export function PhotoTile({ ordinal, coverLabel, representativeLabel, caption, corner, actions, ...photo }:
  PhotoTileProps & { corner?: ReactNode; actions?: ReactNode }) {
  return <span className={styles.tile}>
    <span className={styles.preview}>
      <PhotoImage {...photo} />
      {ordinal !== undefined && <Badge className={styles.ordinal}>{ordinal.toString().padStart(2, '0')}</Badge>}
      {corner && <span className={styles.corner}>{corner}</span>}
      {(representativeLabel || coverLabel) && <span className={styles.labels}>
        {representativeLabel && <Badge className={styles.representative}>{representativeLabel}</Badge>}
        {coverLabel && <Badge className={styles.cover}>{coverLabel}</Badge>}
      </span>}
    </span>
    {(caption || actions) && <span className={styles.bar}><span>{caption}</span>{actions}</span>}
  </span>
}
