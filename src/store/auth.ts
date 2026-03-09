import { defineStore } from 'pinia'

interface AuthState {
    phone: string
    email: string
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        phone: '',
        email: ''
    }),

    actions: {
        setPhone(phone: string) {
            this.phone = phone
        },

        setEmail(email: string) {
            this.email = email
        }
    }
})