import axios, { AxiosError, AxiosResponse } from "axios"
import router from "../app/router"
import { useAuthStore } from "../store/authFlowStore"
import { useSessionStore } from "../store/sessionStore"

const http = axios.create({
  baseURL: "/api",
  withCredentials: true
})

let logoutInProgress = false

function clearSessionAndRedirect(): void {
  const authStore = useAuthStore()
  const sessionStore = useSessionStore()

  authStore.resetSession()
  sessionStore.logout()

  if (router.currentRoute.value.path !== "/") {
    router.replace("/")
  }
}

function isAuthRequest(url?: string): boolean {
  return url?.includes("/auth") ?? false
}

http.interceptors.response.use(
  (response: AxiosResponse) => response,

  async (error: AxiosError) => {
    const status = error.response?.status
    const url = error.config?.url

    if (isAuthRequest(url)) {
      throw error
    }

    if (status !== 401) {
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