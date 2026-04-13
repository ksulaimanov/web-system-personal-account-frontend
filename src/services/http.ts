import axios, { AxiosError, AxiosResponse } from "axios"
import router from "@/app/router"
import { useAuthStore } from "@/store/authFlowStore"
import { useSessionStore } from "@/store/sessionStore"
import { useLocaleStore } from "@/store/localeStore"
import { useDashboardStore } from "@/store/dashboardStore"
import { useServicesStore } from "@/store/servicesStore"

const LOCALE_MAP: Record<string, string> = {
  ru: "RU",
  en: "EN",
  ky: "KY",
}

function toBackendLocale(locale: string): string {
  return LOCALE_MAP[locale] ?? "RU"
}

const http = axios.create({
  baseURL: "/api",
  withCredentials: true
})

let logoutInProgress = false
const localUnauthorizedCodes = new Set([
  "invalid_password",
  "current_password_invalid",
])

function clearSessionAndRedirect(): void {
  const authStore = useAuthStore()
  const sessionStore = useSessionStore()
  const dashboardStore = useDashboardStore()
  const servicesStore = useServicesStore()

  authStore.resetSession()
  sessionStore.logout()
  dashboardStore.reset()
  servicesStore.reset()

  if (router.currentRoute.value.path !== "/") {
    router.replace("/")
  }
}

function normalizePath(url?: string): string {
  if (!url) {
    return ""
  }

  const withoutQuery = url.split("?")[0] ?? ""
  return withoutQuery.startsWith("/api") ? withoutQuery.slice(4) : withoutQuery
}

function isPublicAuthRequest(url?: string): boolean {
  const path = normalizePath(url)

  return (
    path === "/auth/start"
    || path === "/auth/login/password"
    || path === "/auth/otp/email"
    || path === "/auth/otp/telegram"
    || path === "/auth/otp/verify"
    || path === "/auth/password/setup"
    || path === "/auth/logout"
  )
}

function shouldKeepCurrentPageOnUnauthorized(error: AxiosError): boolean {
  const responseData = error.response?.data as { code?: string } | undefined
  const code = responseData?.code?.toLowerCase()
  return code !== undefined && localUnauthorizedCodes.has(code)
}

http.interceptors.request.use((config) => {
  const localeStore = useLocaleStore()
  const path = normalizePath(config.url)

  if (path !== "/transactions") {
    const locale = localeStore.locale
    config.headers["Accept-Language"] = toBackendLocale(locale)
  }

  return config
})

http.interceptors.response.use(
  (response: AxiosResponse) => response,

  async (error: AxiosError) => {
    const status = error.response?.status
    const url = error.config?.url

    if (isPublicAuthRequest(url)) {
      throw error
    }

    if (status !== 401) {
      throw error
    }

    if (shouldKeepCurrentPageOnUnauthorized(error)) {
      throw error
    }

    if (logoutInProgress) {
      clearSessionAndRedirect()
      throw error
    }

    logoutInProgress = true

    try {
      await http.post("/auth/logout")
    } catch {
    } finally {
      clearSessionAndRedirect()
      logoutInProgress = false
    }

    throw error
  }
)

export default http
