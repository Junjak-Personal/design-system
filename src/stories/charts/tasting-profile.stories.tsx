import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { TastingProfileChart, type WhiskyStageNotes, type TastingBeverage, type TastingExtraAttribute, type TastingNotes, type TastingScores } from '../../charts'
import { useLocale } from '../../locale'
import type { SakeTastePoint } from '../../charts'
import { Button } from '../../components/ui/button'
import { SegmentedControl } from '../../components/forms/choices'

const copy = {
  ko: { beer:'맥주', whisky:'위스키', sake:'니혼슈', group:'주종', title:'시음 노트', edit:'노트 편집', done:'편집 마치기',
    hazy:'헤이지 IPA', stout:'커피 스타우트', wheat:'헤페바이젠',
    hopNote:'자몽 껍질', tropicalNote:'망고와 패션프루트', roastNote:'에스프레소와 카카오', spiceNote:'정향', sherry:'셰리 캐스크 위스키', bourbon:'버번 위스키', peated:'피티드 몰트',
    ginjo:'준마이 긴조', kimoto:'기모토 준마이', koshu:'숙성 고슈',
    sherryFinish:'따뜻한 생강과 오크', bourbonFinish:'바닐라 뒤에 남는 오크', peatFinish:'길게 남는 연기',
    raisin:'건포도와 말린 무화과', ginger:'생강과 계피', toffee:'토피와 흑설탕', vanillaPod:'바닐라빈',
    peat:'피트 연기와 잔불', oily:'혀를 감싸는 질감', pear:'배와 청사과', riceSteam:'갓 지은 밥',
    yogurt:'플레인 요거트', almond:'구운 아몬드', agedFruit:'말린 살구' },
  en: { beer:'Beer', whisky:'Whisky', sake:'Sake', group:'Beverage', title:'Tasting notes', edit:'Edit notes', done:'Finish editing',
    hazy:'Hazy IPA', stout:'Coffee stout', wheat:'Hefeweizen',
    hopNote:'Grapefruit peel', tropicalNote:'Mango and passion fruit', roastNote:'Espresso and cocoa', spiceNote:'Clove', sherry:'Sherry cask whisky', bourbon:'Bourbon whiskey', peated:'Peated malt',
    ginjo:'Junmai ginjo', kimoto:'Kimoto junmai', koshu:'Aged koshu',
    sherryFinish:'Warm ginger and oak', bourbonFinish:'Oak after vanilla', peatFinish:'Lingering smoke',
    raisin:'Raisins and dried figs', ginger:'Ginger and cinnamon', toffee:'Toffee and brown sugar', vanillaPod:'Vanilla bean',
    peat:'Peat smoke and embers', oily:'A mouth-coating texture', pear:'Pear and green apple', riceSteam:'Freshly steamed rice',
    yogurt:'Plain yogurt', almond:'Roasted almonds', agedFruit:'Dried apricot' },
  ja: { beer:'ビール', whisky:'ウイスキー', sake:'日本酒', group:'酒類', title:'テイスティングノート', edit:'ノートを編集', done:'編集を終了',
    hazy:'ヘイジーIPA', stout:'コーヒースタウト', wheat:'ヘーフェヴァイツェン',
    hopNote:'グレープフルーツの皮', tropicalNote:'マンゴーとパッションフルーツ', roastNote:'エスプレッソとカカオ', spiceNote:'クローブ', sherry:'シェリー樽ウイスキー', bourbon:'バーボン', peated:'ピーテッドモルト',
    ginjo:'純米吟醸', kimoto:'生酛純米', koshu:'熟成古酒',
    sherryFinish:'生姜の温かさと樽香', bourbonFinish:'バニラの後に残るオーク', peatFinish:'長く続く煙',
    raisin:'レーズンと干しいちじく', ginger:'生姜とシナモン', toffee:'トフィーと黒糖', vanillaPod:'バニラビーンズ',
    peat:'ピートの煙と残り火', oily:'舌を包むような口当たり', pear:'洋梨と青りんご', riceSteam:'炊きたてのご飯',
    yogurt:'プレーンヨーグルト', almond:'ローストアーモンド', agedFruit:'干しあんず' },
}
const beerSamples = {
  hazy: { hopAroma:5, floral:2, citrus:4, tropicalFruit:5, pine:1, herbal:1, malt:2, bitterness:2, sweetness:3, body:4, carbonation:3, dryFinish:2 },
  stout: { hopAroma:1, malt:4, caramel:3, roast:5, bitterness:2, sweetness:2, acidity:1, body:3, carbonation:2, dryFinish:3 },
  wheat: { hopAroma:1, malt:3, banana:4, spice:3, bitterness:1, sweetness:2, acidity:1, body:3, carbonation:5, dryFinish:3 },
} satisfies Record<string, TastingScores>
type BeerStyle = keyof typeof beerSamples

const whiskySamples = {
  sherry: { fruit:2, driedFruit:5, citrus:2, vanilla:2, oak:4, spice:4, sweetness:3, warmth:3, body:4, astringency:2, finish:4 },
  bourbon: { vanilla:5, caramel:4, oak:3, spice:2, sweetness:4, warmth:3, body:3, oiliness:2, finish:3 },
  peated: { smoke:5, malt:3, driedFruit:2, spice:3, sweetness:2, warmth:4, body:4, oiliness:4, finish:5 },
} satisfies Record<string, TastingScores>
const sakeSamples = {
  ginjo: { fruit:5, banana:2, floral:3, rice:2, sweetness:3, acidity:3, umami:2, bitterness:1, body:2, finish:2 },
  kimoto: { rice:5, koji:3, dairy:3, nuts:2, sweetness:2, acidity:4, umami:5, body:4, finish:3 },
  koshu: { driedFruit:4, nuts:5, caramel:4, toast:3, sweetness:4, acidity:2, umami:4, bitterness:2, body:5, finish:5 },
} satisfies Record<string, TastingScores>
type WhiskyStyle = keyof typeof whiskySamples
type SakeStyle = keyof typeof sakeSamples
const sakePositions: Record<SakeStyle, SakeTastePoint> = {
  ginjo:{axes:'dryness-body', x:2, y:2}, kimoto:{axes:'dryness-body', x:4, y:4}, koshu:{axes:'dryness-body', x:2, y:5},
}
const drinks = ['beer','whisky','sake'] as const
function TastingDemo({initial, beerStyle = 'hazy', whiskyStyle = 'sherry', sakeStyle = 'ginjo'}: {
  initial: TastingBeverage; beerStyle?: BeerStyle; whiskyStyle?: WhiskyStyle; sakeStyle?: SakeStyle
}) {
  const locale = useLocale()
  const text = copy[locale]
  const [beverage, setBeverage] = useState(initial)
  const [editing, setEditing] = useState(false)
  const [scores, setScores] = useState<Record<TastingBeverage, TastingScores>>(() => ({
    beer:beerSamples[beerStyle], whisky:whiskySamples[whiskyStyle], sake:sakeSamples[sakeStyle],
  }))
  const [sakePoint, setSakePoint] = useState<SakeTastePoint | null>(sakePositions[sakeStyle])
  const [stageNotes, setStageNotes] = useState<WhiskyStageNotes>()
  const [attributes, setAttributes] = useState<Partial<Record<TastingBeverage, TastingExtraAttribute[]>>>({})
  const [notes, setNotes] = useState<Partial<Record<TastingBeverage,TastingNotes>>>({})
  const beerNotes: Record<BeerStyle,TastingNotes> = {
    hazy:{citrus:text.hopNote, tropicalFruit:text.tropicalNote},
    stout:{roast:text.roastNote},
    wheat:{spice:text.spiceNote},
  }
  const whiskyNotes: Record<WhiskyStyle,TastingNotes> = {
    sherry:{driedFruit:text.raisin, spice:text.ginger}, bourbon:{caramel:text.toffee, vanilla:text.vanillaPod},
    peated:{smoke:text.peat, oiliness:text.oily},
  }
  const stages: Record<WhiskyStyle, WhiskyStageNotes> = {
    sherry:{nose:text.raisin, palate:text.ginger, finish:text.sherryFinish},
    bourbon:{nose:text.vanillaPod, palate:text.toffee, finish:text.bourbonFinish},
    peated:{nose:text.peat, palate:text.oily, finish:text.peatFinish},
  }
  const sakeNotes: Record<SakeStyle,TastingNotes> = {
    ginjo:{fruit:text.pear}, kimoto:{rice:text.riceSteam, dairy:text.yogurt}, koshu:{nuts:text.almond, driedFruit:text.agedFruit},
  }
  const sampleNotes = { beer:beerNotes[beerStyle], whisky:whiskyNotes[whiskyStyle], sake:sakeNotes[sakeStyle] }
  const note = notes[beverage] ?? sampleNotes[beverage]
  const drinkName = text[({beer:beerStyle, whisky:whiskyStyle, sake:sakeStyle})[beverage]]
  return <div className="mx-auto grid w-full max-w-3xl gap-4 p-1 sm:p-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <SegmentedControl name="beverage" label={text.group} value={beverage} onValueChange={setBeverage} options={drinks.map(value => ({value,label:text[value]}))} />
      <Button variant="outline" aria-pressed={editing} data-testid="tasting-notes-edit" onClick={() => setEditing(v => !v)}>{editing ? text.done : text.edit}</Button>
    </div>
    <TastingProfileChart key={beverage} attributes={attributes[beverage]}
      whiskyStageNotes={stageNotes ?? stages[whiskyStyle]} onWhiskyStageNotesChange={editing ? setStageNotes : undefined}
      sakePoint={sakePoint} onSakePointChange={editing ? setSakePoint : undefined}
      onAttributesChange={editing ? next => setAttributes(current => ({...current, [beverage]:next})) : undefined}
      label={drinkName + ' · ' + text.title} beverage={beverage} scores={scores[beverage]} notes={note}
      onScoresChange={editing ? next => setScores(current => ({...current, [beverage]:next})) : undefined}
      onNotesChange={editing ? next => setNotes(current => ({...current, [beverage]:next})) : undefined} />
  </div>
}
export default {title:'UI/Charts/Tasting Profile', component:TastingProfileChart, parameters:{controls:{disable:true}}} satisfies Meta<typeof TastingProfileChart>
export const Beer: StoryObj = { name:'Beer · Hazy IPA', render:() => <TastingDemo initial="beer" /> }
export const CoffeeStout: StoryObj = { render:() => <TastingDemo initial="beer" beerStyle="stout" /> }
export const Hefeweizen: StoryObj = { render:() => <TastingDemo initial="beer" beerStyle="wheat" /> }
export const Whisky: StoryObj = { name:'Whisky · Sherry cask', render:() => <TastingDemo initial="whisky" /> }
export const Bourbon: StoryObj = { render:() => <TastingDemo initial="whisky" whiskyStyle="bourbon" /> }
export const PeatedMalt: StoryObj = { render:() => <TastingDemo initial="whisky" whiskyStyle="peated" /> }
export const Sake: StoryObj = { name:'Sake · Junmai ginjo', render:() => <TastingDemo initial="sake" /> }
export const KimotoJunmai: StoryObj = { render:() => <TastingDemo initial="sake" sakeStyle="kimoto" /> }
export const Koshu: StoryObj = { render:() => <TastingDemo initial="sake" sakeStyle="koshu" /> }
