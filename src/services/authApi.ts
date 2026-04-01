import axios from "axios"
import http from "@/services/http"

const authBase = "/auth"

export type OtpChannel = "EMAIL" | "TELEGRAM"

export type AuthStatus =
  | "NEED_EMAIL"
  | "SELECT_METHOD"
  | "OTP_SENT"
  | "SUCCESS"
  | "FAILED"

export interface AuthResult {
  status: AuthStatus
  channel?: OtpChannel
  resendAfter?: number
  sessionId?: string
  userId?: string
}

export type StartAuthResponse = AuthResult
export type LoginPasswordResponse = AuthResult
export type SendOtpResponse = AuthResult
export type VerifyOtpResponse = AuthResult

export interface AuthApiErrorResponse {
  code?: string
  message?: string
  traceId?: string
}

export interface GetLoginMethodsResponse {
  telegramSubscribed: boolean
  emailOtpAvailable: boolean
  hasPassword: boolean
  requiresEmail: boolean
  defaultMethod?: "EMAIL" | "TELEGRAM" | "PASSWORD"
}

type RawGetLoginMethodsResponse = {
  telegramSubscribed?: boolean
  telegram_subscribed?: boolean
  hasPassword?: boolean
  has_password?: boolean
  passwordSet?: boolean
  password_set?: boolean
  emailOtpAvailable?: boolean
  email_otp_available?: boolean
  requiresEmail?: boolean
  telegramOtpAvailable?: boolean
  passwordAvailable?: boolean
  requires_email?: boolean
  available_methods?: string[]
  default?: string
}

const normalizeDefaultMethod = (
  value?: string
): GetLoginMethodsResponse["defaultMethod"] | undefined => {
  if (value === "telegram_otp" || value === "telegram") {
    return "TELEGRAM"
  }

  if (value === "email_otp" || value === "email") {
    return "EMAIL"
  }

  if (value === "password") {
    return "PASSWORD"
  }

  return undefined
}

const normalizeLoginMethods = (
  payload: RawGetLoginMethodsResponse
): GetLoginMethodsResponse => {
  const availableMethods = (payload.available_methods ?? []).map((method) => method.toLowerCase())
  const telegramSubscribed =
    payload.telegramSubscribed ??
    payload.telegram_subscribed ??
    payload.telegramOtpAvailable ??
    availableMethods.includes("telegram_otp")

  const emailOtpAvailable =
    payload.emailOtpAvailable ??
    payload.email_otp_available ??
    availableMethods.includes("email_otp") ??
    true

  const hasPassword =
    payload.hasPassword ??
    payload.has_password ??
    payload.passwordSet ??
    payload.password_set ??
    payload.passwordAvailable ??
    availableMethods.includes("password")

  const requiresEmail =
    payload.requiresEmail ??
    payload.requires_email ??
    (!telegramSubscribed && !hasPassword)

  return {
    telegramSubscribed,
    emailOtpAvailable,
    hasPassword,
    requiresEmail,
    defaultMethod: normalizeDefaultMethod(payload.default),
  }
}

const shouldTryFallback = (error: unknown): boolean => {
  if (!axios.isAxiosError(error)) {
    return false
  }

  const status = error.response?.status
  return status === 404 || status === 405
}

interface VerifyOtpRequest {
  phone: string
  channel: OtpChannel
  otp: string
  email?: string
}

export const startAuth = async (
    phone: string
): Promise<StartAuthResponse> => {
  const { data } = await http.post<StartAuthResponse>(`${authBase}/start`, {
    phone
  })
  return data
}

export const loginPassword = async (
    phone: string,
    password: string
): Promise<LoginPasswordResponse> => {
  const { data } = await http.post<LoginPasswordResponse>(
      `${authBase}/login/password`,
      {
        phone,
        password
      }
  )

  return data
}

export const sendTelegramOtp = async (
    phone: string
): Promise<SendOtpResponse> => {
  const { data } = await http.post<SendOtpResponse>(
      `${authBase}/otp/telegram`,
      { phone }
  )
  return data
}

export const sendEmailOtp = async (
    phone: string,
    email: string
): Promise<SendOtpResponse> => {
  const { data } = await http.post<SendOtpResponse>(
      `${authBase}/otp/email`,
      {
        phone,
        email
      }
  )
  return data
}

export const getLoginMethods = async (
    phone: string
): Promise<GetLoginMethodsResponse> => {
  try {
    const { data } = await http.post<RawGetLoginMethodsResponse>(
      `${authBase}/check-methods`,
      { phone }
    )

    return normalizeLoginMethods(data)
  } catch (error: unknown) {
    if (!shouldTryFallback(error)) {
      throw error
    }
  }

  const { data } = await http.get<RawGetLoginMethodsResponse>(
    `${authBase}/login-methods`,
    {
      params: { phone }
    }
  )

  return normalizeLoginMethods(data)
}

export const verifyOtp = async (
    phone: string,
    channel: OtpChannel,
    otp: string,
    email?: string
): Promise<VerifyOtpResponse> => {
  const payload: VerifyOtpRequest = {
    phone,
    channel,
    otp
  }

  if (channel === "EMAIL" && email) {
    payload.email = email
  }

  const { data } = await http.post<VerifyOtpResponse>(
      `${authBase}/otp/verify`,
      payload
  )

  return data
}

export const logout = async (): Promise<void> => {
  await http.post(`${authBase}/logout`)
}
