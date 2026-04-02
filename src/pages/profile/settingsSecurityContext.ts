import type { InjectionKey } from 'vue'

import type { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'

export type SettingsSecurityContext = ReturnType<typeof useSettingsSecurity>

export const settingsSecurityContextKey: InjectionKey<SettingsSecurityContext> = Symbol(
  'settings-security-context',
)
