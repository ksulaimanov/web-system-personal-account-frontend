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

export interface TelegramLinkStatusResponse {
  linked: boolean
}

const mapStartAuthToLoginMethods = (
  result: StartAuthResponse
): GetLoginMethodsResponse => {
  if (result.status === "SELECT_METHOD") {
    return {
      telegramSubscribed: false,
      emailOtpAvailable: true,
      hasPassword: true,
      requiresEmail: false,
      defaultMethod: "PASSWORD",
    }
  }

  if (result.status === "NEED_EMAIL") {
    return {
      telegramSubscribed: false,
      emailOtpAvailable: true,
      hasPassword: false,
      requiresEmail: true,
      defaultMethod: "EMAIL",
    }
  }

  if (result.status === "OTP_SENT") {
    const isTelegram = result.channel === "TELEGRAM"
    return {
      telegramSubscribed: isTelegram,
      emailOtpAvailable: true,
      hasPassword: false,
      requiresEmail: !isTelegram,
      defaultMethod: isTelegram ? "TELEGRAM" : "EMAIL",
    }
  }

  return {
    telegramSubscribed: false,
    emailOtpAvailable: true,
    hasPassword: false,
    requiresEmail: true,
  }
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
    email?: string
): Promise<SendOtpResponse> => {
  const body: { phone: string; email?: string } = { phone }
  if (email) body.email = email
  const { data } = await http.post<SendOtpResponse>(
      `${authBase}/otp/email`,
      body
  )
  return data
}

export const getLoginMethods = async (
    phone: string
): Promise<GetLoginMethodsResponse> => {
  const result = await startAuth(phone)
  return mapStartAuthToLoginMethods(result)
}

export const getTelegramLinkStatus = async (): Promise<TelegramLinkStatusResponse> => {
  const { data } = await http.get<TelegramLinkStatusResponse>(`${authBase}/telegram/status`)
  return data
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
