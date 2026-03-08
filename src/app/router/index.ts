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
        }
    ]
})

export default router