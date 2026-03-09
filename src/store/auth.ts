import { defineStore } from 'pinia'

interface AuthState {
    phone: string
    email: string
    emailRequired: boolean
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        phone: '',
        email: '',
        emailRequired: false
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
        }
    }
})