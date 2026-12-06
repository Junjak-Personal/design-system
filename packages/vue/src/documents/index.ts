export { default as DocumentOutline } from './DocumentOutline.vue'
export { default as SaveStatus } from './SaveStatus.vue'
export type { OutlineEntry } from '../../../../src/components/documents/outline-entry'
export type { SaveStatusProps } from './types'
export type DocumentOutlineProps = InstanceType<(typeof import('./DocumentOutline.vue'))['default']>['$props']
