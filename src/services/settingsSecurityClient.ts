import axios, { type AxiosResponse } from 'axios'

import http from '@/services/http'
import type {
  ApiErrorResponse,
  ChangeEmailConfirmOtpRequestDTO,
  ChangeEmailStartRequestDTO,
  ChangePasswordRequestDTO,
  SetPasswordRequestDTO,
  SettingsSecurityActionResponseDTO,
} from '@/types/api/dto'

const settingsSecurityBase = '/settings'

const businessErrorCodes = new Set([
  'CURRENT_PASSWORD_INVALID',
  'EMAIL_ALREADY_USED',
  'OTP_INVALID',
  'OTP_EXPIRED',
  'OTP_ATTEMPTS_EXCEEDED',
])

export type SettingsSecurityClientStatus =
  | 'ok'
  | 'validation_error'
  | 'business_error'
  | 'unauthorized'
  | 'server_error'
  | 'network_error'

export interface SettingsSecurityClientResult<T> {
  data: T
  httpStatus: number
  status: SettingsSecurityClientStatus
  ok: boolean
  error: ApiErrorResponse | null
}

export interface SettingsSecurityActionResult {
  status: string | null
  message: string | null
  resendAfter: number | null
  email: string | null
}

function success<T>(data: T, httpStatus: number): SettingsSecurityClientResult<T> {
  return {
    data,
    httpStatus,
    status: 'ok',
    ok: true,
    error: null,
  }
}

function isValidationError(httpStatus: number, error: ApiErrorResponse | null): boolean {
  return (httpStatus === 400 || httpStatus === 422) && (error?.fieldErrors?.length ?? 0) > 0
}

function isBusinessError(httpStatus: number, error: ApiErrorResponse | null): boolean {
  return httpStatus === 409 || (error?.code != null && businessErrorCodes.has(error.code))
}

function failureFromStatus<T>(
  httpStatus: number,
  fallback: T,
  error: ApiErrorResponse | null = null,
): SettingsSecurityClientResult<T> {
  if (httpStatus === 401) {
    return { data: fallback, httpStatus, status: 'unauthorized', ok: false, error }
  }

  if (isValidationError(httpStatus, error)) {
    return { data: fallback, httpStatus, status: 'validation_error', ok: false, error }
  }

  if (isBusinessError(httpStatus, error)) {
    return { data: fallback, httpStatus, status: 'business_error', ok: false, error }
  }

  if (httpStatus >= 500) {
    return { data: fallback, httpStatus, status: 'server_error', ok: false, error }
  }

  if (httpStatus > 0) {
    return { data: fallback, httpStatus, status: 'business_error', ok: false, error }
  }

  return { data: fallback, httpStatus: 0, status: 'network_error', ok: false, error }
}

function failureFromError<T>(error: unknown, fallback: T): SettingsSecurityClientResult<T> {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const httpStatus = error.response?.status ?? 0
    return failureFromStatus(httpStatus, fallback, error.response?.data ?? null)
  }

  return failureFromStatus(0, fallback, null)
}

function mapActionResult(response: AxiosResponse<SettingsSecurityActionResponseDTO>): SettingsSecurityActionResult {
  return {
    status: response.data.status ?? null,
    message: response.data.message ?? null,
    resendAfter: response.data.resendAfter ?? null,
    email: response.data.email ?? null,
  }
}

async function runRequest<TResponse, TMapped>(
  request: () => Promise<AxiosResponse<TResponse>>,
  map: (response: AxiosResponse<TResponse>) => TMapped,
  fallback: TMapped,
): Promise<SettingsSecurityClientResult<TMapped>> {
  try {
    const response = await request()
    return success(map(response), response.status)
  } catch (error) {
    return failureFromError(error, fallback)
  }
}

export const settingsSecurityClient = {
  async setPassword(payload: SetPasswordRequestDTO): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    return runRequest(
      () => http.post<SettingsSecurityActionResponseDTO>(`${settingsSecurityBase}/password/set`, payload),
      mapActionResult,
      { status: null, message: null, resendAfter: null, email: null },
    )
  },

  async changePassword(
    payload: ChangePasswordRequestDTO,
  ): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    return runRequest(
      () => http.post<SettingsSecurityActionResponseDTO>(`${settingsSecurityBase}/password/change`, payload),
      mapActionResult,
      { status: null, message: null, resendAfter: null, email: null },
    )
  },

  async changeEmailStart(
    payload: ChangeEmailStartRequestDTO,
  ): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    return runRequest(
      () => http.post<SettingsSecurityActionResponseDTO>(`${settingsSecurityBase}/email/change`, payload),
      mapActionResult,
      { status: null, message: null, resendAfter: null, email: null },
    )
  },

  async changeEmailConfirmOtp(
    payload: ChangeEmailConfirmOtpRequestDTO,
  ): Promise<SettingsSecurityClientResult<SettingsSecurityActionResult>> {
    return runRequest(
      () => http.post<SettingsSecurityActionResponseDTO>(`${settingsSecurityBase}/email/confirm-otp`, payload),
      mapActionResult,
      { status: null, message: null, resendAfter: null, email: null },
    )
  },
}
