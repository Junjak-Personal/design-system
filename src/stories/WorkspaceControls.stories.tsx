import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { InputOTP, Slider } from '../components/forms'
import { AlertDialog } from '../components/layout'
import { Button } from '../components/ui/button'
import { CodeBlock } from '../components/ui/code-block'
import { useLocale } from '../locale'

const content = {
  ko: { otp: '인증 코드', hint: '예제 코드 012345를 입력하세요.', verify: '코드 확인', wrong: '코드가 일치하지 않습니다.', verified: '코드를 확인했습니다.', daily: '하루 복습량', unit: '개', book: '산책 단어장', remove: '단어장 삭제', ask: '단어장을 삭제할까요?', consequence: '이 예제의 단어 목록에서 산책 단어장이 삭제됩니다.', cancel: '취소', removed: '단어장을 삭제했습니다.', restore: '예제 복원' },
  en: { otp: 'Verification code', hint: 'Enter the sample code 012345.', verify: 'Check code', wrong: 'The code does not match.', verified: 'Code verified.', daily: 'Daily review goal', unit: ' words', book: 'Walking vocabulary', remove: 'Delete wordbook', ask: 'Delete this wordbook?', consequence: 'Walking vocabulary will be removed from this sample collection.', cancel: 'Cancel', removed: 'Wordbook deleted.', restore: 'Restore example' },
  ja: { otp: '確認コード', hint: 'サンプルコード 012345 を入力してください。', verify: 'コードを確認', wrong: 'コードが一致しません。', verified: 'コードを確認しました。', daily: '1日の復習目標', unit: '語', book: '散歩の単語帳', remove: '単語帳を削除', ask: '単語帳を削除しますか？', consequence: 'サンプルの一覧から散歩の単語帳を削除します。', cancel: 'キャンセル', removed: '単語帳を削除しました。', restore: 'サンプルを復元' },
}

function Verify() {
  const text = content[useLocale()]
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<'editing' | 'wrong' | 'verified'>('editing')
  return <form className="mx-auto grid max-w-sm gap-4 rounded-xl border bg-card p-5"
    onSubmit={event => { event.preventDefault(); setStatus(code === '012345' ? 'verified' : 'wrong') }}>
    <InputOTP name="verification" label={text.otp} description={text.hint} required value={code}
      error={status === 'wrong' ? text.wrong : undefined} onValueChange={value => { setCode(value); setStatus('editing') }} />
    <p role="status" className="text-sm empty:hidden">{status === 'verified' && text.verified}</p>
    <Button type="submit" className="justify-self-end" data-testid="verification-code-check">{text.verify}</Button>
  </form>
}

function ConfirmRemoval() {
  const text = content[useLocale()]
  const [open, setOpen] = useState(false)
  const [present, setPresent] = useState(true)
  return <section className="mx-auto flex max-w-md flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5">
    <span role="status">{present ? text.book : text.removed}</span>
    <Button variant={present ? 'destructive' : 'outline'} data-testid="collection-book-action"
      onClick={() => present ? setOpen(true) : setPresent(true)}>{present ? text.remove : text.restore}</Button>
    <AlertDialog open={open} title={text.ask} description={text.consequence} cancelLabel={text.cancel} confirmLabel={text.remove}
      onOpenChange={setOpen} onConfirm={() => setPresent(false)} />
  </section>
}

function ReviewGoal() {
  const text = content[useLocale()]
  const [value, setValue] = useState(15)
  return <div className="mx-auto max-w-md rounded-xl border bg-card p-5">
    <Slider label={text.daily} name="goal" min={5} max={50} step={5} value={value} valueText={value + text.unit} onValueChange={setValue} />
  </div>
}

const meta = { title: 'UI/Patterns/Workspace Controls', parameters: { controls: { disable: true } } } satisfies Meta
export default meta
export const OneTimeCode: StoryObj = { render: () => <Verify /> }
export const DeleteConfirmation: StoryObj = { render: () => <ConfirmRemoval /> }
export const DailyGoalSlider: StoryObj = { render: () => <ReviewGoal /> }
export const CopyableCode: StoryObj = { render: () => <div className="mx-auto max-w-xl"><CodeBlock title="theme.css" language="css" code={'.ds-theme {\n  --ds-brand-primary: #26624c;\n}'} /></div> }
