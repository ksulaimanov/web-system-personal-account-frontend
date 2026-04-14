import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useLocaleStore } from '@/store/localeStore'
import { profileClient } from '@/services/profileClient'
import { billingClient } from '@/services/billingClient'
import { supportClient } from '@/services/supportClient'
import type { CreateSupportTicketPayload } from '@/services/supportClient'
import type {
  Profile,
  Service,
  ServiceCatalogItem,
  ServiceCategory,
  Tariff,
  Transaction,
  Ticket,
} from '@/types/domain/profile'

export type LoadState = 'idle' | 'loading' | 'success' | 'error'

const AUTO_REFRESH_INTERVAL_MS = 60_000

const DETAILS_FETCH_SIZE = 100
const DETAILS_VIEW_SIZE = 20

function formatDateTime(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())}`
}

export const useDashboardStore = defineStore('dashboard', () => {
  const profileState = ref<LoadState>('idle')
  const profile = ref<Profile | null>(null)
  const servicesState = ref<LoadState>('idle')
  const services = ref<Service[]>([])
  const serviceToggleError = ref('')
  const servicesCatalogState = ref<LoadState>('idle')
  const serviceCategories = ref<ServiceCategory[]>([])
  const serviceCatalog = ref<ServiceCatalogItem[]>([])

  const tariffState = ref<LoadState>('idle')
  const tariff = ref<Tariff | null>(null)

  const recentTransactionsState = ref<LoadState>('idle')
  const recentTransactions = ref<Transaction[]>([])

  const transactionsState = ref<LoadState>('idle')
  const transactions = ref<Transaction[]>([])
  const transactionsDateRange = ref<{ startDate: string; endDate: string } | null>(null)
  const transactionsCurrentPage = ref(0)

  const transactionsPageCount = computed(() =>
    Math.max(1, Math.ceil(transactions.value.length / DETAILS_VIEW_SIZE)),
  )

  const transactionsPagedItems = computed<Transaction[]>(() => {
    const start = transactionsCurrentPage.value * DETAILS_VIEW_SIZE
    return transactions.value.slice(start, start + DETAILS_VIEW_SIZE)
  })

  const ticketsState = ref<LoadState>('idle')
  const tickets = ref<Ticket[]>([])

  const activeTicketsCount = computed(
    () => tickets.value.filter((t) => t.status === 'open' || t.status === 'in_progress').length,
  )

  const serviceSections = computed(() => {
    const byCategory = new Map<string, { id: string; name: string; services: ServiceCatalogItem[] }>()

    for (const category of serviceCategories.value) {
      byCategory.set(category.id, { id: category.id, name: category.name, services: [] })
    }

    for (const service of serviceCatalog.value) {
      const categoryId = service.categoryId ?? 'uncategorized'
      const categoryName = service.categoryName?.trim() || 'Без категории'

      if (!byCategory.has(categoryId)) {
        byCategory.set(categoryId, { id: categoryId, name: categoryName, services: [] })
      }

      byCategory.get(categoryId)?.services.push(service)
    }

    return Array.from(byCategory.values())
  })

  const activeServicesCount = computed(
    () => serviceCatalog.value.filter((service) => service.enabled).length,
  )

  const activeServicesTotal = computed(
    () => serviceCatalog.value.reduce((sum, service) => {
      if (!service.enabled || service.price === null) return sum
      return sum + service.price
    }, 0),
  )

  async function loadProfile() {
    profileState.value = 'loading'
    ticketsState.value = 'loading'

    const result = await profileClient.getProfileFull()
    profile.value = result.data.profile
    tickets.value = result.data.tickets

    const state = result.ok || result.status === 'not_found' ? 'success' : 'error'
    profileState.value = state
    ticketsState.value = state
  }

  async function refreshBalance() {
    try {
      const result = await profileClient.getProfileFull()
      if (result.ok || result.status === 'not_found') {
        profile.value = result.data.profile
        tickets.value = result.data.tickets
      }
    } catch {

    }
  }

  async function loadServices() {
    servicesState.value = 'loading'
    serviceToggleError.value = ''
    const result = await profileClient.getServices()
    services.value = result.data

    if (result.ok || result.status === 'not_found') {
      servicesState.value = 'success'
      return
    }
    servicesState.value = 'error'
  }

  async function loadServicesCatalog() {
    servicesCatalogState.value = 'loading'

    const [categoriesResult, connectedResult, availableResult] = await Promise.all([
      profileClient.getServiceCategories(),
      profileClient.getConnectedServicesCatalog(),
      profileClient.getAvailableServices(),
    ])

    if (!(connectedResult.ok || connectedResult.status === 'not_found')) {
      servicesCatalogState.value = 'error'
      return
    }

    if (!(availableResult.ok || availableResult.status === 'not_found')) {
      servicesCatalogState.value = 'error'
      return
    }

    serviceCategories.value = categoriesResult.ok || categoriesResult.status === 'not_found'
      ? categoriesResult.data
      : []

    const merged = new Map<string, ServiceCatalogItem>()
    for (const service of availableResult.data) merged.set(service.id, service)
    for (const service of connectedResult.data) {
      merged.set(service.id, { ...merged.get(service.id), ...service, enabled: true })
    }

    serviceCatalog.value = Array.from(merged.values())
    servicesCatalogState.value = 'success'
  }

  async function loadTariff() {
    tariffState.value = 'loading'
    try {
      tariff.value = await billingClient.getTariff()
      tariffState.value = 'success'
    } catch {
      tariffState.value = 'error'
    }
  }

  async function loadRecentTransactions() {
    recentTransactionsState.value = 'loading'
    try {
      const now = new Date()
      const end = new Date(now)
      end.setHours(23, 59, 59, 0)
      const start = new Date(now)
      start.setDate(start.getDate() - 7)
      start.setHours(0, 0, 0, 0)

      recentTransactions.value = await billingClient.getTransactions(20, 0, {
        startDate: formatDateTime(start),
        endDate: formatDateTime(end),
      })
      recentTransactionsState.value = 'success'
    } catch {
      recentTransactionsState.value = 'error'
    }
  }

  async function loadTransactionsWithRange(dateFrom: string, dateTo: string) {
    transactionsState.value = 'loading'
    transactionsCurrentPage.value = 0
    transactionsDateRange.value = { startDate: dateFrom, endDate: dateTo }
    try {
      const data = await billingClient.getTransactions(DETAILS_FETCH_SIZE, 0, {
        startDate: dateFrom,
        endDate: dateTo,
      })
      transactions.value = data
      transactionsState.value = 'success'
    } catch {
      transactionsState.value = 'error'
    }
  }

  async function refreshTransactions() {
    if (!transactionsDateRange.value) return
    try {
      const data = await billingClient.getTransactions(DETAILS_FETCH_SIZE, 0, transactionsDateRange.value)
      transactions.value = data

      const maxPage = Math.max(0, Math.ceil(data.length / DETAILS_VIEW_SIZE) - 1)
      if (transactionsCurrentPage.value > maxPage) {
        transactionsCurrentPage.value = maxPage
      }
    } catch {

    }
  }

  function setTransactionsPage(page: number) {
    transactionsCurrentPage.value = Math.max(0, Math.min(page, transactionsPageCount.value - 1))
  }

  async function loadTickets() {
    ticketsState.value = 'loading'
    try {
      tickets.value = await supportClient.getTickets()
      ticketsState.value = 'success'
    } catch {
      ticketsState.value = 'error'
    }
  }

  async function toggleService(id: string) {
    const service = services.value.find(item => item.id === id)
    if (!service) return

    serviceToggleError.value = ''
    const previousState = service.enabled
    service.enabled = !previousState

    const result = await profileClient.toggleService(id, service.enabled)
    if (!result.ok) {
      service.enabled = previousState
      serviceToggleError.value = result.error?.message?.trim()
        || 'Не удалось изменить состояние услуги. Попробуйте позже.'
    } else {
      await refreshBalance()
      loadRecentTransactions()
      refreshTransactions()
    }
  }

  async function createTicket(payload: CreateSupportTicketPayload): Promise<void> {
    await supportClient.createTicket(payload)
    await loadTickets()
  }

  function initDashboard() {
    if (profileState.value === 'idle' || profileState.value === 'error') loadProfile()
    if (servicesState.value === 'idle' || servicesState.value === 'error') loadServices()
    if (servicesCatalogState.value === 'idle' || servicesCatalogState.value === 'error') loadServicesCatalog()
    if (tariffState.value === 'idle' || tariffState.value === 'error') loadTariff()
    if (recentTransactionsState.value === 'idle' || recentTransactionsState.value === 'error') loadRecentTransactions()
  }

  let autoRefreshTimer: ReturnType<typeof setInterval> | null = null

  function doRefresh() {
    if (document.visibilityState !== 'visible') return
    if (profileState.value === 'success') refreshBalance()
    if (tariffState.value === 'success') loadTariff()
    if (recentTransactionsState.value === 'success') loadRecentTransactions()
    if (transactionsState.value === 'success') refreshTransactions()
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'visible') doRefresh()
  }

  function startAutoRefresh() {
    if (autoRefreshTimer !== null) return
    autoRefreshTimer = setInterval(doRefresh, AUTO_REFRESH_INTERVAL_MS)
    document.addEventListener('visibilitychange', handleVisibilityChange)
  }

  function stopAutoRefresh() {
    if (autoRefreshTimer !== null) {
      clearInterval(autoRefreshTimer)
      autoRefreshTimer = null
    }
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }

  const localeStore = useLocaleStore()
  let localeDebounceTimer: ReturnType<typeof setTimeout> | null = null

  watch(
    () => localeStore.locale,
    () => {
      if (localeDebounceTimer) clearTimeout(localeDebounceTimer)
      localeDebounceTimer = setTimeout(() => {
        loadTariff()
        loadServicesCatalog()
        loadProfile()
      }, 300)
    },
  )

  return {
    profileState, profile,
    servicesState, services,
    serviceToggleError,
    servicesCatalogState,
    serviceSections,
    activeServicesCount,
    activeServicesTotal,
    tariffState, tariff,

    recentTransactionsState, recentTransactions,

    transactionsState, transactions,
    transactionsCurrentPage, transactionsPageCount, transactionsPagedItems,
    setTransactionsPage,

    ticketsState, tickets,
    activeTicketsCount,

    initDashboard, createTicket, loadTickets,
    loadTransactionsWithRange, loadRecentTransactions,
    refreshBalance,
    toggleService, loadTariff, loadServicesCatalog,
    startAutoRefresh, stopAutoRefresh,
  }
})
