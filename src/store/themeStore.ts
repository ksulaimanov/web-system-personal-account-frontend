import { defineStore } from "pinia"
import { ref } from "vue"

export type Theme = "light" | "dark"
const THEME_STORAGE_KEY = "wspa_theme"

function parseStoredTheme(value: string | null): Theme | null {
    if (value === "light" || value === "dark") {
        return value
    }

    return null
}

export const useThemeStore = defineStore("theme", () => {
    const theme = ref<Theme>("light")

    function setTheme(value: Theme) {
        theme.value = value
        saveTheme(value)
        applyTheme(value)
    }

    function applyTheme(value: Theme) {
        if (typeof document === "undefined") return

        if (value === "dark") {
            document.documentElement.classList.add("dark")
        } else {
            document.documentElement.classList.remove("dark")
        }
    }

    function initFromStorage() {
        if (typeof window !== "undefined") {
            const storedTheme = parseStoredTheme(window.localStorage.getItem(THEME_STORAGE_KEY))
            if (storedTheme) {
                theme.value = storedTheme
            }
        }

        applyTheme(theme.value)
    }

    function saveTheme(value: Theme) {
        if (typeof window === "undefined") return

        window.localStorage.setItem(THEME_STORAGE_KEY, value)
    }

    return { theme, setTheme, applyTheme, initFromStorage }
})