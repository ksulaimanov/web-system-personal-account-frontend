import { i18n } from '@/i18n'

const SEGMENT_SEPARATOR = ' - '

function catalogKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-zа-яё0-9_]/gi, '')
}

function translateCatalogValue(value: string): string {
  const normalized = value.trim()
  if (!normalized) {
    return value
  }

  const key = `catalog.${catalogKey(normalized)}`
  const translated = i18n.global.t(key)

  return translated === key ? normalized : String(translated)
}

export function localizeTransactionDescription(description: string): string {
  if (!description) {
    return ''
  }

  const segments = description.split(SEGMENT_SEPARATOR).map((item) => item.trim())
  if (segments.length === 1) {
    return translateCatalogValue(description)
  }

  return segments.map(translateCatalogValue).join(SEGMENT_SEPARATOR)
}
