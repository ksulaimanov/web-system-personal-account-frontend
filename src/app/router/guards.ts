import type { NavigationGuardWithThis } from 'vue-router'

import http from '@/services/http'
import { useSessionStore } from '@/store/sessionStore'
import { ROUTE_NAMES } from '@/app/router/routeNames'

export const requireAuthGuard: NavigationGuardWithThis<undefined> = async (to) => {
  if (!to.meta.requiresAuth) {
    return true
  }

  const session = useSessionStore()

  if (session.isAuthenticated) {
    return true
  }

  try {
    await http.get('/profile')
    session.setAuthenticated(true)
    return true
  } catch {
    session.logout()
    return { name: ROUTE_NAMES.LOGIN_PHONE }
  }
}
