export const tagCopy = {
  ko: {
    add: '추가', remove: (tag: string) => tag + ' 태그 삭제',
    added: (tag: string) => '「' + tag + '」 태그를 추가했습니다.',
    removed: (tag: string) => '「' + tag + '」 태그를 삭제했습니다.',
    duplicate: (tag: string) => '「' + tag + '」 태그가 이미 있습니다.',
  },
  en: {
    add: 'Add', remove: (tag: string) => 'Remove ' + tag + ' tag',
    added: (tag: string) => 'Added the tag “' + tag + '”.',
    removed: (tag: string) => 'Removed the tag “' + tag + '”.',
    duplicate: (tag: string) => 'The tag “' + tag + '” already exists.',
  },
  ja: {
    add: '追加', remove: (tag: string) => tag + 'タグを削除',
    added: (tag: string) => '「' + tag + '」タグを追加しました。',
    removed: (tag: string) => '「' + tag + '」タグを削除しました。',
    duplicate: (tag: string) => '「' + tag + '」タグはすでにあります。',
  },
}
