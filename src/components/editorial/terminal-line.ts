export type TerminalLine = {
  kind: 'command' | 'success' | 'info' | 'output'
  text: string
}
