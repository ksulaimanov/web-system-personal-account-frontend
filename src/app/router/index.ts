import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'login-phone',
            component: () => import('../../pages/auth/LoginPhonePage.vue')
        },
        {
            path: '/auth/method',
            name: 'login-method',
            component: () => import('../../pages/auth/LoginMethodPage.vue')
        },
        {
            path: '/auth/email',
            name: 'email-input',
            component: () => import('../../pages/auth/EmailInputPage.vue')
        },
        {
            path: '/auth/otp-email',
            name: 'otp-email',
            component: () => import('../../pages/auth/EmailOtpPage.vue')
        },
        {
            path: '/auth/otp-telegram',
            name: 'otp-telegram',
            component: () => import('../../pages/auth/TelegramOtpPage.vue')
        }
    ]
})

export default router