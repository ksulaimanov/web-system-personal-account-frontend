import axios from "axios"

const api = axios.create({
  baseURL: "/api/auth"
})

export const startAuth = async (phone: string) => {
  const res = await api.post("/start", {
    phone
  })
  return res.data
}

export const loginPassword = async (phone: string, password: string) => {
  const res = await api.post("/login/password", {
    phone,
    password
  })

  return res.data
}

export const sendTelegramOtp = async (phone: string) => {
  const res = await api.post("/otp/telegram", {
    phone
  })
  return res.data
}

export const sendEmailOtp = async (phone: string, email: string) => {
  const res = await api.post("/otp/email", {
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
        hasPassword: true,
    }
}

export const verifyOtp = async (
  phone: string,
  channel: "EMAIL" | "TELEGRAM",
  otp: string,
  email?: string
) => {

  const payload: any = {
    phone,
    channel,
    otp
  }

  if (channel === "EMAIL") {
    payload.email = email
  }

  const res = await api.post("/otp/verify", payload)

  return res.data
}