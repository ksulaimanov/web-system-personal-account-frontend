import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { logout as apiLogout } from '@/services/authApi.ts'
import { ROUTE_NAMES } from '@/app/router/routeNames.ts'
import { useAuthStore } from '@/store/authFlowStore.ts'
import { useSessionStore } from '@/store/sessionStore.ts'
import { useSettingsSecurityStore } from '@/store/settingsSecurityStore.ts'

interface ChangeEmailFlowPayload {
  currentPassword: string
  newEmail: string
  otp: string
}

export function useSettingsSecurity() {
  const router = useRouter()
  const store = useSettingsSecurityStore()
  const auth = useAuthStore()
  const session = useSessionStore()

  const isSubmitting = computed(() => store.isLoading)
  const currentOperation = computed(() => store.currentOperation)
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

  async function performLogout(): Promise<void> {
    try {
      await apiLogout()
    } catch {
      // игнорируем ошибку сети — logout выполняем локально в любом случае
    } finally {
      store.resetOperationState()
      auth.resetSession()
      session.logout()
    }

    await router.replace({ name: ROUTE_NAMES.LOGIN_PHONE })
  }


  async function submitSetPassword(phone: string, password: string) {
    return store.setPassword({ phone, password })
  }

  async function submitChangePassword(phone: string, currentPassword: string, newPassword: string) {
    const result = await store.changePassword({ phone, currentPassword, newPassword })

    if (result.ok) {
      await performLogout()
    }

    return result
  }

  async function startEmailChange(currentPassword: string, newEmail: string) {
    return store.changeEmailStart({ currentPassword, newEmail })
  }

  async function confirmEmailOtp(newEmail: string, otp: string) {
    return store.changeEmailConfirmOtp({ newEmail, otp })
  }

  async function submitEmailChangeFlow(payload: ChangeEmailFlowPayload) {
    const result = await store.runChangeEmailFlow(payload)

    if (result.ok) {
      await performLogout()
    }

    return result
  }

  return {
    isSubmitting,
    currentOperation,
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
