import axios, { type AxiosError, type AxiosResponse } from "axios"
import router from "../app/router"
import { useAuthStore } from "../store/auth"

const http = axios.create({
    baseURL: "/api",
    withCredentials: true
})

let logoutInProgress = false

function clearSessionAndRedirect(): void {
    const authStore = useAuthStore()
    authStore.resetSession()
    if (router.currentRoute.value.path !== "/") {
        router.replace("/")
    }
}

http.interceptors.response.use(
    (successResponse: AxiosResponse) => successResponse,
    async (requestError: AxiosError) => {
        if (requestError.response?.status !== 401) {
            throw requestError
        }
        if (logoutInProgress) {
            clearSessionAndRedirect()
            throw requestError
        }
        logoutInProgress = true
        try {
            await http.post("/auth/logout")
        } catch (logoutRequestError) {
            void logoutRequestError
            // Редиректится несмотря на ошибку logout
        } finally {
            clearSessionAndRedirect()
            logoutInProgress = false
        }
        throw requestError
    }
)

export default http