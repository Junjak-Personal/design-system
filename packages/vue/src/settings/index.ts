import type SettingsPickerRow from './SettingsPickerRow.vue'
export { default as DangerZoneSection, type DangerZoneSectionProps } from './DangerZoneSection.vue'
export { default as SettingsSection } from './SettingsSection.vue'
export { default as SettingsRow } from './SettingsRow.vue'
export { default as SettingsValueRow } from './SettingsValueRow.vue'
export { default as SettingsPickerRow } from './SettingsPickerRow.vue'
export type SettingsSectionProps = InstanceType<(typeof import('./SettingsSection.vue'))['default']>['$props']
export type SettingsRowProps = InstanceType<(typeof import('./SettingsRow.vue'))['default']>['$props']
export type SettingsValueRowProps = InstanceType<
  (typeof import('./SettingsValueRow.vue'))['default']
>['$props']
export type SettingsPickerRowProps<Value extends string | number> = Parameters<
  typeof SettingsPickerRow<Value>
>[0]
