export type AppLocale = 'ru' | 'ky' | 'en'

export const LOCALE_STORAGE_KEY = 'wspa.locale'

export const APP_LOCALES: readonly AppLocale[] = ['ru', 'ky', 'en']

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (APP_LOCALES as readonly string[]).includes(value)
}

export function parseStoredLocale(raw: string | null | undefined): AppLocale {
  if (raw == null || raw.trim() === '') {
    return 'ru'
  }

  const normalized = raw.trim().toLowerCase()

  if (isAppLocale(normalized)) {
    return normalized
  }

  return 'ru'
}

export function readLocaleFromStorage(): AppLocale {
  if (typeof localStorage === 'undefined') {
    return 'ru'
  }

  try {
    return parseStoredLocale(localStorage.getItem(LOCALE_STORAGE_KEY))
  } catch {
    return 'ru'
  }
}

export function writeLocaleToStorage(locale: AppLocale): void {
  if (typeof localStorage === 'undefined') {
    return
  }

  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
  }
}
