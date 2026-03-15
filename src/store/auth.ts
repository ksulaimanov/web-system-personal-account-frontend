import { defineStore } from 'pinia'

interface AuthState {
    phone: string
    email: string
    channel: string
    emailRequired: boolean
    telegramSubscribed: boolean
    hasPassword: boolean
    otpChannel: 'EMAIL' | 'TELEGRAM' | null
    resendAvailableAt: number | null
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        phone: '',
        email: '',
        channel: '',
        emailRequired: false,
        telegramSubscribed: false,
        hasPassword: false,
        otpChannel: null,
        resendAvailableAt: null,
    }),

    actions: {
        setPhone(phone: string) {
            this.phone = phone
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
        },
        setOtpChannel(channel: 'EMAIL' | 'TELEGRAM') {
            this.otpChannel = channel
        },
        setResendAvailableAt(seconds: number) {
            this.resendAvailableAt = Date.now() + seconds * 1000
        },
        clearResendTimer() {
            this.resendAvailableAt = null
        },
        resetSession() {
            this.phone = ''
            this.email = ''
            this.channel = ''
            this.emailRequired = false
            this.telegramSubscribed = false
            this.hasPassword = false
            this.otpChannel = null
            this.resendAvailableAt = null
        }
    }
})