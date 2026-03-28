import { defineStore } from "pinia"
import { ref } from "vue"

export type Theme = "light" | "dark"

export const useThemeStore = defineStore("theme", () => {
    const theme = ref<Theme>("light")

    function setTheme(value: Theme) {
        theme.value = value
        applyTheme(value)
    }

    function applyTheme(value: Theme) {
        if (value === "dark") {
            document.documentElement.classList.add("dark")
        } else {
            document.documentElement.classList.remove("dark")
        }
    }

    return { theme, setTheme, applyTheme }
})