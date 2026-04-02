import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import {
  settingsSecurityClient,
  type SettingsSecurityActionResult,
  type SettingsSecurityClientResult,
} from '@/services/settingsSecurityClient'
import type {
  ChangeEmailConfirmOtpRequestDTO,
  ChangeEmailStartRequestDTO,
  ChangePasswordRequestDTO,
  SetPasswordRequestDTO,
} from '@/types/api/dto'
import type {
  SettingsSecurityLoadState,
  SettingsSecurityOperation,
  SettingsSecurityOperationMeta,
  SettingsSecurityUiError,
} from '@/types/domain/settingsSecurity'

const defaultActionResult: SettingsSecurityActionResult = {
  status: null,
  message: null,
  resendAfter: null,
  email: null,
}

export const useSettingsSecurityStore = defineStore('settingsSecurity', () => {
  const state = ref<SettingsSecurityLoadState>('idle')
  const currentOperation = ref<SettingsSecurityOperation | null>(null)
  const lastActionResult = ref<SettingsSecurityActionResult>({ ...defaultActionResult })
  const lastError = ref<SettingsSecurityUiError | null>(null)
  const lastOperationMeta = ref<SettingsSecurityOperationMeta>({
    operation: null,
    success: false,
  })

  const isLoading = computed(() => state.value === 'loading')
  const isError = computed(() => state.value === 'error')
  const hasFieldErrors = computed(() => (lastError.value?.fieldErrors.length ?? 0) > 0)
  const fieldErrorsByName = computed<Record<string, string>>(() => {
    const entries = (lastError.value?.fieldErrors ?? []).map((item) => [item.field, item.message] as const)
    return Object.fromEntries(entries)
  })

  function resetOperationState() {
    state.value = 'idle'
    currentOperation.value = null
    lastError.value = null
    lastActionResult.value = { ...defaultActionResult }
    lastOperationMeta.value = {
      operation: null,
      success: false,
    }
  }

  function defaultErrorMessage(status: SettingsSecurityLoadState | SettingsSecurityClientResult<SettingsSecurityActionResult>['status']): string {
    if (status === 'network_error') {
      return 'Ошибка сети. Проверьте интернет.'
    }

    if (status === 'server_error') {
      return 'Ошибка сервера. Попробуйте позже.'
    }

    if (status === 'unauthorized') {
      return 'Сессия истекла. Войдите снова.'
    }

    return 'Не удалось выполнить операцию. Проверьте данные и попробуйте снова.'
  }

  function toUiError(result: SettingsSecurityClientResult<SettingsSecurityActionResult>): SettingsSecurityUiError | null {
    if (result.ok) {
      return null
    }

    const status = result.status === 'ok' ? 'business_error' : result.status

    if (!result.error) {
      return {
        status,
        code: null,
        message: defaultErrorMessage(status),
        traceId: null,
        fieldErrors: [],
      }
    }

    return {
      status,
      code: result.error.code ?? null,
      message: result.error.message ?? defaultErrorMessage(status),
      traceId: result.error.traceId ?? null,
      fieldErrors: (result.error.fieldErrors ?? []).map((item) => ({
        field: item.field,
        message: item.message,
      })),
    }
  }

  async function runSecurityRequest(
    operation: SettingsSecurityOperation,
    request: () => Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>>,
  ): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    state.value = 'loading'
    currentOperation.value = operation
    lastError.value = null

    const result = await request()
    lastActionResult.value = result.data

    if (result.ok) {
      state.value = 'success'
      lastOperationMeta.value = { operation, success: true }
      return result
    }

    state.value = 'error'
    lastOperationMeta.value = { operation, success: false }
    lastError.value = toUiError(result)
    return result
  }

  async function setPassword(payload: SetPasswordRequestDTO) {
    return runSecurityRequest('set_password', () => settingsSecurityClient.setPassword(payload))
  }

  async function changePassword(payload: ChangePasswordRequestDTO) {
    return runSecurityRequest('change_password', () => settingsSecurityClient.changePassword(payload))
  }

  async function changeEmailStart(payload: ChangeEmailStartRequestDTO) {
    return runSecurityRequest('change_email_start', () => settingsSecurityClient.changeEmailStart(payload))
  }

  async function changeEmailConfirmOtp(payload: ChangeEmailConfirmOtpRequestDTO) {
    return runSecurityRequest('change_email_confirm_otp', () => settingsSecurityClient.changeEmailConfirmOtp(payload))
  }

  async function runChangeEmailFlow(payload: {
    currentPassword: string
    newEmail: string
    otp: string
  }): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    const startResult = await runSecurityRequest('change_email_full_flow', () =>
      settingsSecurityClient.changeEmailStart({
        currentPassword: payload.currentPassword,
        newEmail: payload.newEmail,
      }),
    )

    if (!startResult.ok) {
      return startResult
    }

    return runSecurityRequest('change_email_full_flow', () =>
      settingsSecurityClient.changeEmailConfirmOtp({
        newEmail: payload.newEmail,
        otp: payload.otp,
      }),
    )
  }

  return {
    state,
    currentOperation,
    lastOperationMeta,
    isLoading,
    isError,
    hasFieldErrors,
    fieldErrorsByName,
    lastActionResult,
    lastError,
    resetOperationState,
    setPassword,
    changePassword,
    changeEmailStart,
    changeEmailConfirmOtp,
    runChangeEmailFlow,
  }
})
