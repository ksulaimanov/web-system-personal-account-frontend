import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from '@/app/router'
import App from '@/App.vue'
import { i18n } from '@/i18n'
import { useLocaleStore } from '@/store/localeStore'
import { useThemeStore } from '@/store/themeStore'
import '@/styles/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(i18n)
useLocaleStore(pinia).initFromStorage()
useThemeStore(pinia).initFromStorage()
app.use(router)

app.mount('#app')