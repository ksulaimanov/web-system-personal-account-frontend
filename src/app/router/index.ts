import http from "../../services/http"
import { useSessionStore } from "../../store/sessionStore"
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
            path: '/auth/password',
            name: 'password',
            component: () => import('../../pages/auth/PasswordInputPage.vue')
        },
        {
            path: '/auth/email',
            name: 'email-input',
            component: () => import('../../pages/auth/EmailInputPage.vue')
        },
        {
            path: '/auth/otp/:channel',
            name: 'otp',
            component: () => import('../../pages/auth/OtpPage.vue'),
            props: true
        },
        {
            path: '/profile',
            name: 'profile',
            component: () => import('../../pages/profile/ProfilePage.vue'),
            meta: { requiresAuth: true }
        }
    ]
})

router.beforeEach(async (to, from, next) => {

    if (!to.meta.requiresAuth) {
        next()
        return
    }

    const session = useSessionStore()

    if (session.isAuthenticated) {
        next()
        return
    }

    try {
        await http.get("/profile")
        session.setAuthenticated(true)
        next()
    } catch {
        next("/")
    }

})

export default router