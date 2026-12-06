import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale, type Locale } from '../locale'
import { DescriptionList } from '../components/data/description-list'
import { DetailSection } from '../components/detail'
import { TextField, TextareaField } from '../components/forms/fields'
import { TastingProfileChart, type TastingProfileProps } from '../charts'
import { Tag, TagInput } from '../components/tags'
import { Button } from '../components/ui/button'
import shelf from './assets/dassai-shelf.webp'

const copy = {
  ko: {
    name:'닷사이 준마이다이긴죠 45', title:'술 이름', info:'제품 정보', tasting:'시음 기록', tags:'향미 태그', profile:'향미 프로필', sample:'차트를 살펴볼 수 있도록 예시 점수를 채웠습니다.',
    impression:'첫인상', pairing:'페어링 메모', edit:'기록 편집', cancel:'취소', save:'저장', source:'원문 시음 노트',
    photo:'야마구치 주류 매장에 진열된 닷사이', brand:'브랜드', brewery:'양조장', region:'산지', kind:'특정명칭',
    rice:'주미', polish:'정미보합 (%)', abv:'도수 (%)', smv:'일본주도', acid:'산도',
    flavors:['리치·백도향','화사한 긴죠향','은은한 단맛','깔끔한 후미'],
    first:'야마구치에서 45·39·23을 차례로 마셨을 때, 45는 알코올감이 비교적 강하게 느껴졌다.',
    food:'간단한 과자를 곁들였던 기억이지만 정확한 안주는 기억나지 않는다.',
  },
  en: {
    name:'Dassai Junmai Daiginjo 45', title:'Bottle name', info:'Bottle details', tasting:'Tasting record', tags:'Flavor tags', profile:'Tasting profile', sample:'Sample ratings illustrate how to read the chart.',
    impression:'First impression', pairing:'Pairing notes', edit:'Edit record', cancel:'Cancel', save:'Save', source:'Original tasting note',
    photo:'Dassai bottles on a shop shelf in Yamaguchi', brand:'Brand', brewery:'Brewery', region:'Region', kind:'Classification',
    rice:'Rice', polish:'Rice polishing ratio (%)', abv:'Alcohol by volume (%)', smv:'Sake meter value', acid:'Acidity',
    flavors:['Lychee and white peach','Floral ginjo aroma','Gentle sweetness','Clean finish'],
    first:'Tasted 45, 39 and 23 in that order in Yamaguchi. The alcohol stood out in the 45.',
    food:'Possibly a simple snack. I don’t recall the exact pairing.',
  },
  ja: {
    name:'獺祭 純米大吟醸 45', title:'銘柄名', info:'商品情報', tasting:'試飲記録', tags:'香味タグ', profile:'香味プロフィール', sample:'チャートの見方を示すため、記入例の数値を表示しています。',
    impression:'第一印象', pairing:'ペアリングメモ', edit:'記録を編集', cancel:'キャンセル', save:'保存', source:'元の試飲記録',
    photo:'山口県の酒店に並ぶ獺祭', brand:'ブランド', brewery:'蔵元', region:'産地', kind:'特定名称',
    rice:'酒米', polish:'精米歩合 (%)', abv:'アルコール分 (%)', smv:'日本酒度', acid:'酸度',
    flavors:['ライチ・白桃の香り','華やかな吟醸香','ほのかな甘み','すっきりした後味'],
    first:'山口で45・39・23の順に飲み比べたとき、45はアルコール感がやや強く感じられた。',
    food:'簡単なお菓子だった気がするが、正確なおつまみは覚えていない。',
  },
}

const bottle = {brand:'獺祭', brewery:'旭酒造', region:'山口県', kind:'純米大吟醸', rice:'山田錦', polish:'45', abv:'16', smv:'+3', acid:'1.5'}
const fields = ['brand','brewery','region','kind','rice','polish','abv','smv','acid'] as const

type JournalProfile = Pick<TastingProfileProps, 'scores' | 'notes' | 'attributes' | 'sakePoint'>

const sampleProfile: JournalProfile = {
  sakePoint:{axes:'dryness-body', x:3, y:3},
  scores:{floral:3, fruit:4, rice:2, sweetness:3, acidity:3, umami:2, bitterness:1, body:2, finish:2},
}

function Journal({locale}: {locale: Locale}) {
  const text = copy[locale]
  const [saved, setSaved] = useState(() => ({
    title:text.name, bottle, tags:text.flavors, profile:sampleProfile,
    impression:text.first, pairing:text.food,
  }))
  const [draft, setDraft] = useState<typeof saved | null>(null)
  const record = draft ?? saved
  function updateProfile(change: Partial<JournalProfile>) {
    setDraft(current => current && {...current, profile:{...current.profile, ...change}})
  }
  return <article className="mx-auto grid max-w-2xl gap-3 p-4 text-foreground">
    <header className="grid min-w-0 gap-4 sm:grid-cols-[10rem_1fr] sm:items-center">
      <img src={shelf} alt={text.photo} className="aspect-video w-full rounded-lg object-cover" />
      <div><h1 className="text-2xl font-semibold">{record.title}</h1>
        <a className="text-sm text-muted-foreground underline" href="https://www.jun-devlog.win/blog/tasting/dassai-45" data-testid="bottle-source-open">{text.source}</a></div>
    </header>
    <form onSubmit={event => {
      event.preventDefault()
      if (draft) { setSaved(draft); setDraft(null) }
    }}>
      <DetailSection title={text.info} action={!draft && <Button variant="outline" data-testid="bottle-record-edit" onClick={() => setDraft(saved)}>{text.edit}</Button>}>
        {draft ? <div className="grid gap-3 sm:grid-cols-2">
          <TextField required label={text.title} name="title" value={draft.title} onChange={e => setDraft({...draft,title:e.target.value})} />
          {fields.map(key => <TextField
            type={key === 'polish' || key === 'abv' || key === 'acid' ? 'number' : 'text'}
            min={0} max={key === 'polish' || key === 'abv' ? 100 : undefined} step="any" key={key} label={text[key]} name={key} value={draft.bottle[key]}
            onChange={e => setDraft({...draft,bottle:{...draft.bottle,[key]:e.target.value}})} />)}
        </div> : <DescriptionList label={text.info} items={fields.map(key => ({id:key, term:text[key], value:record.bottle[key]}))} />}
      </DetailSection>
      <DetailSection title={text.tasting}>
        <div className="grid gap-5">
          {draft ? <TagInput label={text.tags} value={draft.tags} onValueChange={tags => setDraft({...draft,tags})} />
            : <ul aria-label={text.tags} className="flex flex-wrap gap-2">{record.tags.map(tag => <li key={tag}><Tag label={tag} /></li>)}</ul>}
          <p className="text-sm text-muted-foreground">{text.sample}</p>
          <TastingProfileChart key={draft ? 'edit' : 'read'} label={text.profile} beverage="sake" expandPalateDetails {...record.profile}
            onSakePointChange={draft ? sakePoint => updateProfile({sakePoint}) : undefined}
            onScoresChange={draft ? scores => updateProfile({scores}) : undefined}
            onNotesChange={draft ? notes => updateProfile({notes}) : undefined}
            onAttributesChange={draft ? attributes => updateProfile({attributes}) : undefined} />
          {(['impression','pairing'] as const).map(key => draft
            ? <TextareaField key={key} label={text[key]} name={key} value={draft[key]} onChange={e => setDraft({...draft,[key]:e.target.value})} />
            : <div key={key}><h3 className="mb-1 text-sm font-semibold">{text[key]}</h3><p className="whitespace-pre-wrap text-sm">{record[key]}</p></div>)}
        </div>
      </DetailSection>
      {draft && <div className="flex justify-end gap-2">
        <Button variant="outline" data-testid="bottle-record-cancel" onClick={() => setDraft(null)}>{text.cancel}</Button>
        <Button type="submit" data-testid="bottle-record-save">{text.save}</Button>
      </div>}
    </form>
  </article>
}
function BottleJournal() {
  const locale = useLocale()
  return <Journal key={locale} locale={locale} />
}
export default {title:'Examples/App/Bottle Journal', component:BottleJournal, parameters:{controls:{disable:true}}} satisfies Meta<typeof BottleJournal>
export const Dassai45: StoryObj = { render:() => <BottleJournal /> }
