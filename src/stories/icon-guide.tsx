import { useState } from 'react'
import { Icon } from '@iconify/react'
import add from '@iconify-icons/material-symbols/add'
import search from '@iconify-icons/material-symbols/search'
import book from '@iconify-icons/material-symbols/menu-book-outline'
import back from '@iconify-icons/material-symbols/arrow-back'
import next from '@iconify-icons/material-symbols/chevron-right'
import close from '@iconify-icons/material-symbols/close'
import check from '@iconify-icons/material-symbols/check'
import success from '@iconify-icons/material-symbols/check-circle-outline'
import bookmark from '@iconify-icons/material-symbols/bookmark'
import bookmarkOutline from '@iconify-icons/material-symbols/bookmark-outline'
import { Button } from '../components/ui/button'
import { Tooltip } from '../components/ui/tooltip'
import { useLocale } from '../locale'

const symbols = [
  ['add', add], ['search', search], ['menu-book-outline', book],
  ['close', close], ['arrow-back', back], ['chevron-right', next], ['check', check], ['check-circle-outline', success],
] as const
const scale = [
  { role: 'compact', size: 12, className: 'size-icon-compact' },
  { role: 'inline', size: 16, className: 'size-icon-inline' },
  { role: 'control', size: 20, className: 'size-icon-control' },
  { role: 'feature', size: 24, className: 'size-icon-feature' },
] as const
const copy = {
  ko: {
    meaning: '동작에 맞는 아이콘 고르기', family: '한 툴바에서는 같은 계열의 Material Symbols를 쓰세요. Rounded를 골랐다면 모든 아이콘의 모서리를 통일하세요. 북마크는 선택 전에는 외곽선, 선택 후에는 채움으로 표시합니다.',
    symbols: { add: '항목 추가', search: '검색', 'menu-book-outline': '단어장', close: '현재 창 닫기', 'arrow-back': '이전 화면으로', 'chevron-right': '항목 상세 보기', check: '현재 선택값', 'check-circle-outline': '작업 성공' },
    distinction: '「취소」와 「삭제」는 동작을 글자로 표시합니다. 읽기 전용 행에는 화살표를 붙이지 마세요. 오른쪽에서 왼쪽으로 읽는 화면(RTL)에서는 이동 화살표의 방향을 바꾸세요.',
    sizing: '아이콘 크기와 터치 영역', roles: { compact: '작은 보조 표시', inline: '본문·버튼 안', control: '목록 앞·모바일 버튼', feature: '주요 상태 표시' },
    example: '아이콘 전용 버튼', mark: '북마크', hint: '북마크 버튼을 누르면 20px 아이콘이 채워집니다. 터치 영역은 44 × 44px로 유지됩니다. 툴바에서는 툴팁으로 동작을 설명하고, 토글 버튼은 aria-pressed로 선택 상태를 알리세요.',
    state: '북마크에 추가됨', idle: '북마크에 없음',
  },
  en: {
    meaning: 'Choose by meaning', family: 'Use Material Symbols with one outline style per group. Reserve filled glyphs for selected states. Apply rounded shapes to the whole group.',
    symbols: { add: 'Add an item', search: 'Search', 'menu-book-outline': 'Word list', close: 'Close this window', 'arrow-back': 'Go back one screen', 'chevron-right': 'Open row details', check: 'Selected option', 'check-circle-outline': 'Action succeeded' },
    distinction: 'Give Cancel and Delete visible labels. Omit the chevron on read-only rows. Mirror navigation arrows in right-to-left layouts.',
    sizing: 'Glyphs and touch targets', roles: { compact: 'Small indicator', inline: 'Text and buttons', control: 'List rows and mobile controls', feature: 'Prominent status' },
    example: 'Icon-only button', mark: 'Bookmark', hint: 'Press Bookmark to fill the 20px icon. The touch target stays 44 × 44px. Give toolbar buttons a tooltip and expose toggle state with aria-pressed.',
    state: 'Bookmarked', idle: 'Not bookmarked',
  },
  ja: {
    meaning: '操作に合うシンボル', family: 'Material Symbolsを基本とし、グループ内の輪郭をそろえます。選択状態は塗りつぶしで示します。Roundedはグループ単位で使います。',
    symbols: { add: '項目を追加', search: '検索', 'menu-book-outline': '単語帳', close: 'ウィンドウを閉じる', 'arrow-back': '前の画面に戻る', 'chevron-right': '行の詳細を開く', check: '選択中の項目', 'check-circle-outline': '操作が完了' },
    distinction: '「キャンセル」と「削除」は文字で示します。読み取り専用の行では矢印を省き、RTLでは移動方向を反転します。',
    sizing: '図柄とタッチ領域', roles: { compact: '小さな補助表示', inline: '本文・ボタン内', control: '行頭・モバイル操作', feature: '主要な状態表示' },
    example: 'アイコンボタン', mark: 'ブックマーク', hint: 'ブックマークを押すと20pxのアイコンが塗りつぶされます。タッチ領域は44 × 44pxのままです。ツールバーのボタンにはツールチップを付け、トグルの選択状態はaria-pressedで伝えます。',
    state: 'ブックマークに追加済み', idle: 'ブックマーク未登録',
  },
}

export function IconGuide() {
  const text = copy[useLocale()]
  const [marked, setMarked] = useState(false)
  return <div className="grid gap-8">
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{text.meaning}</h2>
      <p className="text-sm text-muted-foreground">{text.family}</p>
      <dl className="divide-y rounded-lg border bg-card px-4">
        {symbols.map(([name, icon]) =>
          <div key={name} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <dt className="flex items-center gap-3 text-sm"><Icon icon={icon} aria-hidden="true"
              className={'size-icon-control ' + (name === 'arrow-back' || name === 'chevron-right' ? 'rtl:rotate-180' : '')} />{text.symbols[name]}</dt>
            <dd className="font-mono text-xs text-muted-foreground">{name}</dd>
          </div>)}
      </dl>
      <p className="text-sm text-muted-foreground">{text.distinction}</p>
    </section>
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{text.sizing}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{scale.map(({ role, size, className }) =>
        <figure key={role} className="rounded-lg border bg-card p-3">
          <span className="mb-2 flex h-7 items-center"><Icon icon={bookmarkOutline} className={className} aria-hidden="true" /></span>
          <figcaption className="grid gap-1 text-sm"><b>{text.roles[role]}</b><code className="text-xs">{role} · {size}px</code></figcaption>
        </figure>)}</div>
    </section>
    <section className="grid gap-3"><h2 className="text-lg font-semibold">{text.example}</h2>
      <p className="text-sm text-muted-foreground">{text.hint}</p>
      <div className="flex items-center gap-3">
        <Tooltip content={text.mark}><Button variant="ghost" size="icon-touch" aria-label={text.mark} aria-pressed={marked}
          data-testid="icon-bookmark-toggle" onClick={() => setMarked(!marked)}>
          <Icon icon={marked ? bookmark : bookmarkOutline} aria-hidden="true" />
        </Button></Tooltip>
        <span className="text-sm">{marked ? text.state : text.idle}</span>
      </div>
    </section>
  </div>
}
