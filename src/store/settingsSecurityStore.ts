import { defineStore } from 'pinia'
import { ref } from 'vue'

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
import type { SettingsSecurityLoadState, SettingsSecurityUiError } from '@/types/domain/settingsSecurity'

const defaultActionResult: SettingsSecurityActionResult = {
  status: null,
  message: null,
  resendAfter: null,
  email: null,
}

export const useSettingsSecurityStore = defineStore('settingsSecurity', () => {
  const state = ref<SettingsSecurityLoadState>('idle')
  const lastActionResult = ref<SettingsSecurityActionResult>({ ...defaultActionResult })
  const lastError = ref<SettingsSecurityUiError | null>(null)

  function resetOperationState() {
    state.value = 'idle'
    lastError.value = null
    lastActionResult.value = { ...defaultActionResult }
  }

  function toUiError(result: SettingsSecurityClientResult<SettingsSecurityActionResult>): SettingsSecurityUiError | null {
    if (result.ok || !result.error) {
      return null
    }

    return {
      status: result.status,
      code: result.error.code ?? null,
      message: result.error.message ?? null,
      traceId: result.error.traceId ?? null,
      fieldErrors: (result.error.fieldErrors ?? []).map((item) => ({
        field: item.field,
        message: item.message,
      })),
    }
  }

  async function runSecurityRequest(
    request: () => Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>>,
  ): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    state.value = 'loading'
    lastError.value = null

    const result = await request()
    lastActionResult.value = result.data

    if (result.ok) {
      state.value = 'success'
      return result
    }

    state.value = 'error'
    lastError.value = toUiError(result)
    return result
  }

  async function setPassword(payload: SetPasswordRequestDTO) {
    return runSecurityRequest(() => settingsSecurityClient.setPassword(payload))
  }

  async function changePassword(payload: ChangePasswordRequestDTO) {
    return runSecurityRequest(() => settingsSecurityClient.changePassword(payload))
  }

  async function changeEmailStart(payload: ChangeEmailStartRequestDTO) {
    return runSecurityRequest(() => settingsSecurityClient.changeEmailStart(payload))
  }

  async function changeEmailConfirmOtp(payload: ChangeEmailConfirmOtpRequestDTO) {
    return runSecurityRequest(() => settingsSecurityClient.changeEmailConfirmOtp(payload))
  }

  return {
    state,
    lastActionResult,
    lastError,
    resetOperationState,
    setPassword,
    changePassword,
    changeEmailStart,
    changeEmailConfirmOtp,
  }
})
