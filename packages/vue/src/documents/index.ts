export { default as DocumentOutline } from './DocumentOutline.vue'
export { default as LegalDocumentLayout } from './LegalDocumentLayout.vue'
export { default as SaveStatus } from './SaveStatus.vue'
export type { OutlineEntry } from '../../../../src/components/documents/outline-entry'
export type { LegalDocumentLayoutProps, SaveStatusProps } from './types'
export type DocumentOutlineProps = InstanceType<(typeof import('./DocumentOutline.vue'))['default']>['$props']
