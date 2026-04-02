import { defineStore } from 'pinia'

import { i18n } from '@/i18n'
import {
  type AppLocale,
  isAppLocale,
  readLocaleFromStorage,
  writeLocaleToStorage,
} from '@/i18n/localeStorage'

export const useLocaleStore = defineStore('locale', {
  state: () => ({}),

  getters: {
    locale(): AppLocale {
      return i18n.global.locale.value as AppLocale
    },
  },

  actions: {
    initFromStorage() {
      const next = readLocaleFromStorage()
      i18n.global.locale.value = next
    },

    setLocale(locale: AppLocale) {
      if (!isAppLocale(locale)) {
        return
      }
      i18n.global.locale.value = locale
      writeLocaleToStorage(locale)
    },
  },
})
