import { createRouter, createWebHistory } from 'vue-router'

import { requireAuthGuard } from '@/app/router/guards'
import { ROUTE_NAMES } from '@/app/router/routeNames'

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
        },
        {
            path: '/support',
            redirect: {
                name: ROUTE_NAMES.PROFILE,
                query: { tab: 'tickets' }
            }
        },
        {
            path: '/support/tickets',
            redirect: {
                name: ROUTE_NAMES.PROFILE,
                query: { tab: 'tickets' }
            }
        },
        {
            path: '/support/tickets/create',
            name: ROUTE_NAMES.SUPPORT_TICKET_CREATE,
            component: () => import('@/pages/support/SupportTicketCreatePage.vue'),
            meta: { requiresAuth: true }
        },
        {
            path: '/support/tickets/:id',
            redirect: (to) => ({
                name: ROUTE_NAMES.PROFILE,
                query: {
                    tab: 'tickets',
                    ticketId: String(to.params.id ?? '')
                }
            })
        }
    ]
})

router.beforeEach(requireAuthGuard)

export default router
