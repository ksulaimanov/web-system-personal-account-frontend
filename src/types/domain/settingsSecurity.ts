export type SettingsSecurityLoadState = 'idle' | 'loading' | 'success' | 'error'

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
