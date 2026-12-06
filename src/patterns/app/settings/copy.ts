import type { Locale } from '../../../lib/locale'

export const settingsCopy = {
  ko: {
    title: '설정', study: '학습', general: '일반', quiz: '퀴즈 설정', stats: '퀴즈 통계', language: '언어', theme: '테마',
    system: '시스템 설정', light: '라이트', dark: '다크', volume: '학습량', start: '하루가 시작되는 시각',
    daily: '하루 카드 수', reserve: '새 단어 확보', auto: '자동 설정', mix: '출제', word: '단어', example: '빈칸 채우기',
    scope: '단어 범위', level: 'JLPT 레벨 필터', all: '전체', reminders: '알림', notify: '매일 학습 알림',
    follow: '추가 알림', followHelp: '매일 학습 알림이 켜져 있을 때 적용되는 간격이에요.', off: '꺼짐', back: '설정으로 돌아가기', close: '닫기', save: '저장', saved: '퀴즈 설정을 저장했어요.',
    unsaved: '변경사항이 저장되지 않았어요', confirm: '지금 나가면 입력한 내용이 사라져요.', stay: '계속 편집', discard: '변경사항 버리기',
    count: (n: number) => n + '장', after: (n: number) => n + '시간 뒤',
  },
  en: {
    title: 'Settings', study: 'Study', general: 'General', quiz: 'Quiz Settings', stats: 'Quiz statistics', language: 'Language', theme: 'Theme',
    system: 'System', light: 'Light', dark: 'Dark', volume: 'Daily volume', start: 'A new day starts at',
    daily: 'Cards per day', reserve: 'New word minimum', auto: 'Auto', mix: 'Question types', word: 'Flashcard', example: 'Fill in the blank',
    scope: 'Word scope', level: 'JLPT level filter', all: 'All', reminders: 'Reminders', notify: 'Daily study reminder',
    follow: 'Follow-up reminder', followHelp: 'This interval applies when the daily study reminder is on.', off: 'Off', back: 'Back to settings', close: 'Close', save: 'Save', saved: 'Quiz settings saved.',
    unsaved: 'You have unsaved changes', confirm: 'Leaving will discard your edits.', stay: 'Keep editing', discard: 'Discard changes',
    count: (n: number) => n + (n === 1 ? ' card' : ' cards'), after: (n: number) => n + ' hours later',
  },
  ja: {
    title: '設定', study: '学習', general: '一般', quiz: 'クイズ設定', stats: 'クイズ統計', language: '言語', theme: 'テーマ',
    system: 'システム設定', light: 'ライト', dark: 'ダーク', volume: '学習量', start: '学習日が切り替わる時刻',
    daily: '1日あたりのカード数', reserve: '新出単語の割合', auto: '自動', mix: '出題形式', word: '単語', example: '穴埋め',
    scope: '単語の範囲', level: 'JLPTレベル', all: 'すべて', reminders: '通知', notify: '学習リマインダー',
    follow: '追加リマインダー', followHelp: '学習リマインダーがオンのときに適用される間隔です。', off: 'オフ', back: '設定に戻る', close: '閉じる', save: '保存', saved: 'クイズ設定を保存しました。',
    unsaved: '変更が保存されていません', confirm: 'この画面を離れると、変更内容は失われます。', stay: '編集を続ける', discard: '変更を破棄',
    count: (n: number) => n + '枚', after: (n: number) => n + '時間後',
  },
} satisfies Record<Locale, Record<string, string | ((n: number) => string)>>
