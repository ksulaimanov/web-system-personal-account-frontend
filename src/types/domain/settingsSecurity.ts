export type SettingsSecurityLoadState = 'idle' | 'loading' | 'success' | 'error'
export type SettingsSecurityOperation =
  | 'set_password'
  | 'change_password'
  | 'change_email_start'
  | 'change_email_confirm_otp'
  | 'change_email_full_flow'

export interface SettingsSecurityFieldError {
  field: string
  message: string
}

export interface SettingsSecurityUiError {
  status:
    | 'validation_error'
    | 'business_error'
    | 'unauthorized'
    | 'server_error'
    | 'network_error'
  code: string | null
  message: string | null
  traceId: string | null
  fieldErrors: SettingsSecurityFieldError[]
}

export interface SettingsSecurityOperationMeta {
  operation: SettingsSecurityOperation | null
  success: boolean
}
