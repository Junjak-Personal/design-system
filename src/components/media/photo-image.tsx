import { useState } from 'react'
import { Icon } from '@iconify/react'
import unavailable from '@iconify-icons/material-symbols/broken-image-outline'
import { useLocale } from '../../locale'
import { photoCopy, type PhotoSource } from './photo'
import styles from './photo.module.css'

type ImageProps = PhotoSource & { loading?: 'eager' | 'lazy' }

function ImageFrame({ src, srcSet, sizes, alt, width, height, loading = 'lazy' }: ImageProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const copy = photoCopy[useLocale()]
  return <span className={styles.frame} data-status={status} aria-busy={status === 'loading'}>
    <img className={styles.image} src={src || undefined} srcSet={srcSet} sizes={sizes} alt={alt} width={width} height={height}
      loading={loading} decoding="async" draggable={false}
      ref={img => { if (img?.complete) setStatus(img.naturalWidth ? 'ready' : 'error') }}
      onLoad={() => setStatus('ready')} onError={() => setStatus('error')} />
    {status === 'error' && <span className={styles.failed} role="img" aria-label={alt ? copy.unavailable + ' · ' + alt : copy.unavailable}>
      <Icon icon={unavailable} aria-hidden="true" />{copy.unavailable}
    </span>}
  </span>
}

export function PhotoImage(props: ImageProps) {
  return <ImageFrame key={JSON.stringify([props.src, props.srcSet, props.sizes])} {...props} />
}
