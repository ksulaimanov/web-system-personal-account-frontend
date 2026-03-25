import http from "@/services/http"

const authBase = "/auth"

export type OtpChannel = "EMAIL" | "TELEGRAM"

export type StartAuthStatus =
  | "NEED_EMAIL"
  | "SELECT_METHOD"
  | "OTP_SENT"

export interface StartAuthResponse {
  status: StartAuthStatus
  channel?: OtpChannel
  resendAfter?: number
}

export interface LoginPasswordResponse {
  accessToken: string
  refreshToken?: string
}

export interface SendOtpResponse {
  resendAfter: number
}

export interface GetLoginMethodsResponse {
  telegramSubscribed: boolean
  hasPassword: boolean
}

export interface VerifyOtpResponse {
  status: "SUCCESS" | "FAILED"
  code?: "invalid_otp" | "otp_expired" | string
  accessToken?: string
  refreshToken?: string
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
  const { data } = await http.get<GetLoginMethodsResponse>(
      `${authBase}/login-methods`,
      {
        params: { phone }
      }
  )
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