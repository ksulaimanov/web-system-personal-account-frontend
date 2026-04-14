import type { NavigationGuardWithThis } from 'vue-router'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import { profileClient } from '@/services/profileClient'
import { useSessionStore } from '@/store/sessionStore'

const AUTH_ROUTES = new Set<string>([
  ROUTE_NAMES.LOGIN_PHONE,
  ROUTE_NAMES.LOGIN_METHOD,
  ROUTE_NAMES.EMAIL_INPUT,
  ROUTE_NAMES.PASSWORD,
  ROUTE_NAMES.OTP
])

const isAuthRoute = (routeName: unknown): boolean =>
  typeof routeName === 'string' && AUTH_ROUTES.has(routeName)

export const requireAuthGuard: NavigationGuardWithThis<undefined> = async (to) => {
  const session = useSessionStore()

  if (isAuthRoute(to.name)) {
    if (session.isAuthenticated) {
      return { name: ROUTE_NAMES.PROFILE, replace: true }
    }
    return true
  }

  if (!to.meta.requiresAuth) {
    return true
  }

  if (session.isAuthenticated) {
    return true
  }

  const accessResult = await profileClient.probeAccess()

  if (accessResult.ok) {
    session.setAuthenticated(true)
    return true
  }

  session.logout()
  return { name: ROUTE_NAMES.LOGIN_PHONE }
}
