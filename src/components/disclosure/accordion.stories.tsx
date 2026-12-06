import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { Accordion, type AccordionProps } from './accordion'

const copy = {
  ko: { label: '단어장 도움말', add: '단어를 어떻게 저장하나요?', addBody: '단어 상세에서 단어장을 선택한 뒤 저장을 누르세요.', review: '저장한 단어를 어떻게 복습하나요?', reviewBody: '복습할 단어장을 열고 퀴즈를 시작하세요.' },
  en: { label: 'Word list help', add: 'How do I save a word?', addBody: 'Open the word, select a word list, then choose Save.', review: 'How do I review saved words?', reviewBody: 'Open the word list you want to review and start a quiz.' },
  ja: { label: '単語帳の使い方', add: '単語を保存するには？', addBody: '単語の詳細画面で単語帳を選び、保存を押します。', review: '保存した単語を復習するには？', reviewBody: '復習したい単語帳を開いて、クイズを始めます。' },
}

function Preview({ mode }: Pick<AccordionProps, 'mode'>) {
  const text = copy[useLocale()]
  return <Accordion className="max-w-xl" mode={mode} label={text.label} items={[
    { id: 'save', title: text.add, content: text.addBody },
    { id: 'review', title: text.review, content: text.reviewBody },
  ]} />
}

const meta = { title: 'UI/Disclosure/Accordion', component: Accordion, tags: ['autodocs'],
  render: ({ mode }) => <Preview mode={mode} />, args: { mode: 'multiple', label: '', items: [] },
  argTypes: { mode: { control: 'inline-radio', options: ['multiple', 'single'] }, label: { control: false }, items: { control: false } },
} satisfies Meta<typeof Accordion>
export default meta
type Story = StoryObj<typeof meta>
export const Multiple: Story = {}
export const Single: Story = { args: { mode: 'single' } }
