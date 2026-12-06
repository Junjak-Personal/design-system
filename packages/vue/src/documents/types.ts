export type SaveStatusProps =
  | { status: 'saved' | 'dirty' | 'saving' | 'conflict' | 'format'; draftStored?: false; message?: never }
  | { status: 'offline'; draftStored: boolean; message?: never }
  | { status: 'error'; message: string; draftStored?: false }
