import { useEffect, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { LoadingButton } from './loading-button'

const copy = {
  ko: ['단어장 저장', '저장하는 중', '단어장을 저장했습니다.'],
  en: ['Save vocabulary', 'Saving', 'Vocabulary saved.'],
  ja: ['単語帳を保存', '保存中', '単語帳を保存しました。'],
}
function Preview() {
  const [idleLabel, busyLabel, success] = copy[useLocale()]
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  useEffect(() => {
    if (status !== 'saving') return
    const timer = window.setTimeout(() => setStatus('saved'), 1000)
    return () => window.clearTimeout(timer)
  }, [status])
  return <div className="flex max-w-lg flex-wrap items-center justify-end gap-3">
    <span role="status" className="text-sm text-muted-foreground">{status === 'saved' ? success : status === 'saving' ? busyLabel : ''}</span>
    <LoadingButton loading={status === 'saving'} loadingLabel={busyLabel} onClick={() => setStatus('saving')}>{idleLabel}</LoadingButton>
  </div>
}
const meta = { title: 'UI/Actions/Loading Button', component: LoadingButton, tags: ['autodocs'] } satisfies Meta<typeof LoadingButton>
export default meta
export const Save: StoryObj = { render: () => <Preview /> }
