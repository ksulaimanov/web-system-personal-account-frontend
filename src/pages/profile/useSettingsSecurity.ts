import { computed } from 'vue'

import { useSettingsSecurityStore } from '@/store/settingsSecurityStore'

interface ChangeEmailFlowPayload {
  currentPassword: string
  newEmail: string
  otp: string
}

export function useSettingsSecurity() {
  const store = useSettingsSecurityStore()

  const isSubmitting = computed(() => store.isLoading)
  const hasError = computed(() => store.isError)
  const errorMessage = computed(() => store.lastError?.message ?? null)
  const errorCode = computed(() => store.lastError?.code ?? null)
  const fieldErrors = computed(() => store.fieldErrorsByName)

  const pendingEmail = computed(() => store.lastActionResult.email)
  const resendAfter = computed(() => store.lastActionResult.resendAfter)
  const lastOperation = computed(() => store.lastOperationMeta.operation)

  function getFieldError(fieldName: string): string | null {
    return fieldErrors.value[fieldName] ?? null
  }

  function clearState() {
    store.resetOperationState()
  }

  async function submitSetPassword(newPassword: string) {
    return store.setPassword({ newPassword })
  }

  async function submitChangePassword(currentPassword: string, newPassword: string) {
    return store.changePassword({ currentPassword, newPassword })
  }

  async function startEmailChange(currentPassword: string, newEmail: string) {
    return store.changeEmailStart({ currentPassword, newEmail })
  }

  async function confirmEmailOtp(newEmail: string, otp: string) {
    return store.changeEmailConfirmOtp({ newEmail, otp })
  }

  async function submitEmailChangeFlow(payload: ChangeEmailFlowPayload) {
    return store.runChangeEmailFlow(payload)
  }

  return {
    isSubmitting,
    hasError,
    errorMessage,
    errorCode,
    fieldErrors,
    pendingEmail,
    resendAfter,
    lastOperation,
    getFieldError,
    clearState,
    submitSetPassword,
    submitChangePassword,
    startEmailChange,
    confirmEmailOtp,
    submitEmailChangeFlow,
  }
}
