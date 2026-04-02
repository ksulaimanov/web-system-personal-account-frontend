export type SettingsPageLoadState = 'idle' | 'loading' | 'ready' | 'error'

export type SettingsSection = 'password' | 'email'

export type SettingsSectionMode = 'view' | 'edit'

export interface SettingsSectionError {
    message: string | null
    code: string | null
}

export interface SettingsPageError {
    message: string | null
    code: string | null
}

export interface SettingsFormDrafts {
    currentPassword: string
    newPassword: string
    confirmPassword: string
    newEmail: string
    otp: string
}