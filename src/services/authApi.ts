import http from "./http"
import { useSessionStore } from "../store/sessionStore"

const authBase = "/auth"

export const startAuth = async (phone: string) => {
  const res = await http.post(`${authBase}/start`, { phone })
  return res.data
}

export const loginPassword = async (phone: string, password: string) => {
  const res = await http.post(`${authBase}/login/password`, {
    phone,
    password
  })

  const session = useSessionStore()
  session.setAuthenticated(true)
  
  return res.data
}

export const sendTelegramOtp = async (phone: string) => {
  const res = await http.post(`${authBase}/otp/telegram`, { phone })
  return res.data
}

export const sendEmailOtp = async (phone: string, email: string) => {
  const res = await http.post(`${authBase}/otp/email`, {
    phone,
    email
  })
  return res.data
}

export const getLoginMethods = async (phone: string) => {
  console.log("getLoginMethods", { phone })
  await new Promise((resolve) => setTimeout(resolve, 800))
  return {
    telegramSubscribed: true,
    hasPassword: true
  }
}

export const verifyOtp = async (
    phone: string,
    channel: "EMAIL" | "TELEGRAM",
    otp: string,
    email?: string
) => {
  const payload: Record<string, unknown> = {
    phone,
    channel,
    otp
  }
  if (channel === "EMAIL") {
    payload.email = email
  }
  const res = await http.post(`${authBase}/otp/verify`, payload)

  const session = useSessionStore()
  session.setAuthenticated(true)

  return res.data
}

export const logout = async () => {
  await http.post(`${authBase}/logout`)
}