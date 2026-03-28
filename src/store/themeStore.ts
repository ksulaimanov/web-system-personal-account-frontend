import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark'

export const useThemeStore = defineStore('theme', () => {
    const theme = ref<Theme>('light')

    function setTheme(value: Theme) {
        theme.value = value
        applyTheme(value)
    }

    function applyTheme(value: Theme) {
        const root = document.documentElement
        if (value === 'dark') {
            root.classList.add('dark')
        } else {
            root.classList.remove('dark')
        }
    }

    return { theme, setTheme }
})