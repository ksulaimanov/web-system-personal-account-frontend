import { profileClient } from "../../services/profileClient"
import { useSessionStore } from "../../store/sessionStore"
import { createRouter, createWebHistory } from 'vue-router'
import { ROUTE_NAMES } from "@/app/router/routeNames"
import { requireAuthGuard } from "@/app/router/guards"

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: ROUTE_NAMES.LOGIN_PHONE,
            component: () => import('@/pages/auth/LoginPhonePage.vue')
        },
        {
            path: '/auth/method',
            name: ROUTE_NAMES.LOGIN_METHOD,
            component: () => import('@/pages/auth/LoginMethodPage.vue')
        },
        {
            path: '/auth/password',
            name: ROUTE_NAMES.PASSWORD,
            component: () => import('@/pages/auth/PasswordInputPage.vue')
        },
        {
            path: '/auth/email',
            name: ROUTE_NAMES.EMAIL_INPUT,
            component: () => import('@/pages/auth/EmailInputPage.vue')
        },
        {
            path: '/auth/otp/:channel',
            name: ROUTE_NAMES.OTP,
            component: () => import('@/pages/auth/OtpPage.vue'),
            props: true
        },
        {
            path: '/profile',
            name: ROUTE_NAMES.PROFILE,
            component: () => import('@/pages/profile/ProfilePage.vue'),
            meta: { requiresAuth: true }
        }
    ]
})

router.beforeEach(async (to) => {

  if (!to.meta.requiresAuth) {
    return true
  }

  const session = useSessionStore()

  if (session.isAuthenticated) {
    return true
  }

  const accessResult = await profileClient.probeAccess()

  if (accessResult.ok) {
    session.setAuthenticated(true)
    return true
  }

  session.logout()
  return "/"

})

export default router