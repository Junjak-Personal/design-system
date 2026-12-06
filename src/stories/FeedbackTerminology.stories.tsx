import type { Meta, StoryObj } from '@storybook/react-vite'
import { useLocale, type Locale } from '../locale'

type Entry = { term: string; story?: string } & Record<Locale, string>
const groups: { title: Record<Locale, string>; entries: Entry[] }[] = [
  { title: { ko: '사용자의 응답을 기다리는 창', en: 'Windows that wait for input', ja: '入力を待つ画面' }, entries: [
    { term: 'Dialog', story: 'ui-overlay-adaptive-dialog--dialog',
      ko: '대화상자. 단어장 이름 변경처럼 별도의 입력이나 선택을 마치는 창이다. J-DS에서는 AdaptiveDialog를 쓴다.',
      en: 'A window for a task such as renaming a wordbook. Use AdaptiveDialog.',
      ja: '単語帳の名前変更など、入力や選択を行うダイアログ。AdaptiveDialog を使う。' },
    { term: 'Alert Dialog', story: 'ui-patterns-workspace-controls--delete-confirmation',
      ko: '확인 대화상자. 단어장 영구 삭제처럼 결과가 중요한 작업에서 계속할지 취소할지 묻는다. J-DS의 AlertDialog는 취소에 먼저 포커스를 둔다.',
      en: 'Requests a decision before a consequential action such as permanent deletion. AlertDialog initially focuses Cancel.',
      ja: '単語帳の完全削除など、重要な操作を続行するか確認する。AlertDialog は最初にキャンセルへフォーカスを移す。' },
    { term: 'Modal · Sheet', story: 'ui-overlay-adaptive-dialog--default',
      ko: 'Modal은 창이 열린 동안 배경 조작을 막는 동작이다. Sheet는 화면 가장자리에서 열리는 모양이다. 같은 대화상자를 모바일에서 모달 시트로 표시할 수 있다.',
      en: 'Modal describes a window that blocks interaction with the background. A sheet opens at a screen edge. The same dialog can appear as a modal sheet on mobile.',
      ja: 'モーダルは背後の操作を止める動作、シートは画面端に開く表示形式。モバイルでは同じダイアログをモーダルシートとして表示できる。' },
  ] },
  { title: { ko: '작업을 계속하면서 보는 메시지', en: 'Feedback while a task continues', ja: '作業を続けながら読むメッセージ' }, entries: [
    { term: 'Inline Notice · Alert', story: 'ui-feedback-inline-notice--retry',
      ko: '인라인 안내는 문제가 생긴 위치에 메시지를 남긴다. 동기화 실패처럼 즉시 알려야 하면 Alert로 읽어 주되 입력 포커스는 유지한다. J-DS의 InlineNotice는 error에 alert, info와 success에 status를 쓴다.',
      en: 'An inline notice stays beside the affected content. An alert announces an urgent update without moving focus. InlineNotice uses alert for errors and status for info and success.',
      ja: 'インライン通知は該当箇所に残す。同期失敗などはフォーカスを移さずに読み上げる。InlineNotice は error に alert、info と success に status を使う。' },
    { term: 'Message API · Notification API', story: 'ui-feedback-feedback-api--default',
      ko: 'FeedbackProvider 아래에서 useMessage()로 짧은 결과를, useNotification()으로 제목과 본문이 있는 알림 카드를 띄운다. 로딩 메시지는 같은 자리에서 완료 또는 오류로 바꿀 수 있다.',
      en: 'Under FeedbackProvider, useMessage() shows a brief result and useNotification() opens a notification card. Update a loading message in place when the operation finishes.',
      ja: 'FeedbackProvider 内で useMessage() は短い結果を、useNotification() はタイトルと本文を備えた通知を表示する。処理の完了時にローディングメッセージを更新できる。' },
    { term: 'Snackbar · Toast', story: 'ui-feedback-snackbar--undo',
      ko: '화면 가장자리에서 방금 한 작업의 결과를 전한다. J-DS의 표준 이름은 Snackbar다. 「복사했어요」처럼 메시지만 띄우는 형태는 흔히 Toast라고도 부른다. 「즐겨찾기에서 해제했어요 · 실행 취소」처럼 액션을 넣으면 자동으로 닫지 않는다.',
      en: 'Shows the result of a recent action at the screen edge. J-DS calls this Snackbar. A message such as “Copied” is often called a toast. A snackbar with an Undo action stays until acted on or dismissed.',
      ja: '直前の操作結果を画面端に表示する。J-DS での名称は Snackbar。「コピーしました」のような表示はトーストとも呼ばれる。「元に戻す」がある場合は自動で閉じない。' },
  ] },
  { title: { ko: '제품 기능과 라이브러리 이름', en: 'Product features and library names', ja: '製品機能とライブラリ名' }, entries: [
    { term: 'Notification', story: 'ui-feedback-notification-inbox--from-bell',
      ko: '사용자에게 전달할 이벤트 알림. 예를 들어 공유 단어장 초대는 알림함에 남기거나 푸시로 보낼 수 있다. 화면에는 useNotification()으로 알림 카드를 띄울 수 있다. NotificationInbox는 알림 목록과 읽음 상태를 표시한다. 저장과 푸시 전송은 소비 앱에서 담당한다.',
      en: 'An event for the user, such as a shared wordbook invitation. It can reach an inbox or be delivered by push, and useNotification() can preview it as a card. NotificationInbox displays events and their read state. The consuming app handles storage and push delivery.',
      ja: '共有単語帳への招待など、利用者に届けるイベント。通知一覧に残したりプッシュで配信したりでき、画面内での通知には useNotification() を使える。NotificationInbox は通知と既読状態を表示する。保存とプッシュ配信は利用アプリが担う。' },
    { term: 'Sonner',
      ko: 'React에서 토스트를 구현하는 라이브러리 이름이다. 기획·디자인 문서에는 화면 유형인 Snackbar를 쓰고, Sonner라는 이름은 해당 라이브러리를 채택한 프로젝트의 구현 문서에서 쓴다.',
      en: 'A React library for rendering toasts. Use Snackbar in J-DS design specs and Sonner in implementation notes when a project uses that library.',
      ja: 'React 用のトーストライブラリ。J-DS の仕様書では Snackbar と呼び、採用したプロジェクトの実装資料では Sonner と記す。' },
  ] },
]
const title = { ko: '대화상자와 알림 용어', en: 'Dialog and feedback terminology', ja: 'ダイアログと通知の用語' }
function Terminology() {
  const locale = useLocale()
  const globals = new URLSearchParams(window.location.search).get('globals')
  return <article className="mx-auto grid max-w-3xl gap-8 p-4 sm:p-8">
    <h1 className="text-3xl font-bold tracking-tight">{title[locale]}</h1>
    {groups.map(({ title, entries }) => <section key={title.en}>
      <h2 className="mb-2 text-xl font-semibold">{title[locale]}</h2>
      <dl className="divide-y border-y">{entries.map(entry => {
        const params = new URLSearchParams({ path: '/story/' + entry.story })
        if (globals) params.set('globals', globals)
        return <div key={entry.term} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="font-semibold">{entry.story
            ? <a className="text-accent-foreground underline underline-offset-4" target="_top" href={'./?' + params}
                data-testid={'terminology-example-' + entry.story}>{entry.term}</a> : entry.term}</dt>
          <dd className="text-sm leading-relaxed">{entry[locale]}</dd>
        </div>
      })}</dl>
    </section>)}
  </article>
}

export default { title: 'Guidelines/Feedback Terminology', component: Terminology,
  parameters: { layout: 'fullscreen', controls: { disable: true } } } satisfies Meta<typeof Terminology>
export const Default: StoryObj<typeof Terminology> = {}
