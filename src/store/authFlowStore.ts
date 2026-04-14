import { defineStore } from 'pinia'

import { ROUTE_NAMES } from '@/app/router/routeNames'

const PHONE_STORAGE_KEY = 'wspa.auth.phone'
const HAS_PASSWORD_STORAGE_KEY = 'wspa.auth.hasPassword'
const TELEGRAM_SUBSCRIBED_STORAGE_KEY = 'wspa.auth.telegramSubscribed'

type OtpEntryRouteName =
  | typeof ROUTE_NAMES.LOGIN_PHONE
  | typeof ROUTE_NAMES.LOGIN_METHOD
  | typeof ROUTE_NAMES.EMAIL_INPUT

function readStoredPhone(): string {
  if (typeof window === 'undefined') {
    return ''
  }

  return window.localStorage.getItem(PHONE_STORAGE_KEY) ?? ''
}

function readStoredHasPassword(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  return window.localStorage.getItem(HAS_PASSWORD_STORAGE_KEY) === '1'
}

function readStoredTelegramSubscribed(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  return window.localStorage.getItem(TELEGRAM_SUBSCRIBED_STORAGE_KEY) === '1'
}

interface AuthState {
  phone: string
  email: string
  emailRequired: boolean
  telegramSubscribed: boolean
  hasPassword: boolean
  otpChannel: 'EMAIL' | 'TELEGRAM' | null
  otpEntryRouteName: OtpEntryRouteName | null
  resendAvailableAt: number | null
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    phone: readStoredPhone(),
    email: '',
    emailRequired: false,
    telegramSubscribed: readStoredTelegramSubscribed(),
    hasPassword: readStoredHasPassword(),
    otpChannel: null,
    otpEntryRouteName: null,
    resendAvailableAt: null,
  }),

  actions: {
    setPhone(phone: string) {
      this.phone = phone

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PHONE_STORAGE_KEY, phone)
      }
    },

    startFlow(phone: string) {
      this.setPhone(phone)
      this.email = ''
      this.emailRequired = false
      this.telegramSubscribed = false
      this.hasPassword = false
      this.otpChannel = null
      this.otpEntryRouteName = null
      this.resendAvailableAt = null
    },

    setEmail(email: string) {
      this.email = email
    },

    setEmailRequired(required: boolean) {
      this.emailRequired = required
    },

    setLoginMethods(payload: { telegramSubscribed: boolean; hasPassword: boolean }) {
      this.telegramSubscribed = payload.telegramSubscribed
      this.hasPassword = payload.hasPassword

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(
          TELEGRAM_SUBSCRIBED_STORAGE_KEY,
          payload.telegramSubscribed ? '1' : '0',
        )
        window.localStorage.setItem(HAS_PASSWORD_STORAGE_KEY, payload.hasPassword ? '1' : '0')
      }
    },

    setTelegramSubscribed(value: boolean) {
      this.telegramSubscribed = value

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(TELEGRAM_SUBSCRIBED_STORAGE_KEY, value ? '1' : '0')
      }
    },

    setHasPassword(value: boolean) {
      this.hasPassword = value

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(HAS_PASSWORD_STORAGE_KEY, value ? '1' : '0')
      }
    },

    setOtpChannel(channel: 'EMAIL' | 'TELEGRAM') {
      this.otpChannel = channel
    },

    setOtpEntryRouteName(routeName: OtpEntryRouteName) {
      this.otpEntryRouteName = routeName
    },

    setResendAvailableAt(seconds: number) {
      this.resendAvailableAt = Date.now() + seconds * 1000
    },

    clearOtpState() {
      this.otpChannel = null
      this.otpEntryRouteName = null
      this.resendAvailableAt = null
    },

    resetSession() {
      this.phone = ''
      this.email = ''
      this.emailRequired = false
      this.telegramSubscribed = false
      this.hasPassword = false
      this.clearOtpState()

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(PHONE_STORAGE_KEY)
        window.localStorage.removeItem(HAS_PASSWORD_STORAGE_KEY)
        window.localStorage.removeItem(TELEGRAM_SUBSCRIBED_STORAGE_KEY)
      }
    },
  },
})
