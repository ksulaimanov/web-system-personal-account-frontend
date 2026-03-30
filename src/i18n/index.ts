import { createI18n } from 'vue-i18n'

import en from '@/locales/en.json'
import ky from '@/locales/ky.json'
import ru from '@/locales/ru.json'

export type { AppLocale } from './localeStorage'

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: 'ru',
  fallbackLocale: 'ru',
  messages: { ru, ky, en },
})
