import type { NavigationGuardWithThis } from 'vue-router'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import { profileClient } from '@/services/profileClient'
import { useSessionStore } from '@/store/sessionStore'

export const requireAuthGuard: NavigationGuardWithThis<undefined> = async (to) => {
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
  return { name: ROUTE_NAMES.LOGIN_PHONE }
}
