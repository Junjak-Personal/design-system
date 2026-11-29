import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from './badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card'
import { useLocale } from '../../locale'

const meta = { title: 'UI/Container/Card', component: Card, tags: ['autodocs'], parameters: { layout: 'centered' } } satisfies Meta<typeof Card>
export default meta
export const Default: StoryObj<typeof meta> = { name: '기본', render: function Preview() {
  const locale = useLocale()
  const text = { ko: ['저장한 단어', '최근 추가한 단어', '명사'], en: ['Saved words', 'Recently added', 'Noun'], ja: ['保存した単語', '最近追加した単語', '名詞'] }[locale]
  return <Card className="w-72 max-w-full"><CardHeader><CardTitle>{text[0]}</CardTitle><CardDescription>{text[1]}</CardDescription></CardHeader>
    <CardContent className="flex items-center justify-between"><strong lang="ja">言葉</strong><Badge>{text[2]}</Badge></CardContent></Card>
} }
