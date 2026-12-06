import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale } from '../../locale'
import { AvatarGroup } from './avatar'

const copy = {
  ko: { label: '단어장 편집자', people: ['김하늘', '박지후', '이솔', '정유진', '홍민서'], overflow: (count: number) => '외 ' + count + '명' },
  en: { label: 'Word list editors', people: ['Robin Kim', 'Ari Park', 'Sol Lee', 'Yujin Jung', 'Minseo Hong'], overflow: (count: number) => count + ' more editors' },
  ja: { label: '単語帳の編集者', people: ['佐藤 葵', '山田 陽', '田中 澪', '高橋 花', '伊藤 蓮'], overflow: (count: number) => 'ほか' + count + '人' },
}

const meta = { title: 'UI/Data/Avatar Group', component: AvatarGroup, tags: ['autodocs'], parameters: { layout: 'centered' },
  argTypes: { limit: { control: { type: 'range', min: 1, max: 5, step: 1 } }, people: { control: false }, overflowLabel: { control: false }, label: { control: false } },
} satisfies Meta<typeof AvatarGroup>
export default meta
export const Editors: StoryObj<Pick<Parameters<typeof AvatarGroup>[0], 'limit'>> = { args: { limit: 3 }, render: function Preview({ limit }) {
  const text = copy[useLocale()]
  return <AvatarGroup label={text.label} people={text.people.map(name => ({ id: name, name }))} limit={limit} overflowLabel={text.overflow} />
} }
