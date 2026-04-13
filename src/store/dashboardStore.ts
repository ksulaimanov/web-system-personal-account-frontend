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
  TransactionSummary,
  Ticket,
} from '@/types/domain/profile'

export type LoadState = 'idle' | 'loading' | 'success' | 'error'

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
  const transactionsState = ref<LoadState>('idle')
  const transactions = ref<Transaction[]>([])
  const transactionSummary = ref<TransactionSummary>({ expenses: 0, topups: 0, total: 0 })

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
      if (!service.enabled || service.price === null) {
        return sum
      }
      return sum + service.price
    }, 0),
  )

  async function loadProfile() {
    if (!profile.value) {
      profileState.value = 'loading'
    }
    if (tickets.value.length === 0) {
      ticketsState.value = 'loading'
    }

    const result = await profileClient.getProfileFull()
    profile.value = result.data.profile
    tickets.value = result.data.tickets

    const state = result.ok || result.status === 'not_found' ? 'success' : 'error'
    profileState.value = state
    ticketsState.value = state
  }

  async function loadServices() {
    if (services.value.length === 0) {
      servicesState.value = 'loading'
    }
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
    if (serviceCatalog.value.length === 0) {
      servicesCatalogState.value = 'loading'
    }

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

    for (const service of availableResult.data) {
      merged.set(service.id, service)
    }

    for (const service of connectedResult.data) {
      merged.set(service.id, { ...merged.get(service.id), ...service, enabled: true })
    }

    serviceCatalog.value = Array.from(merged.values())
    servicesCatalogState.value = 'success'
  }

  async function loadTariff() {
    if (!tariff.value) {
      tariffState.value = 'loading'
    }
    try {
      tariff.value = await billingClient.getTariff()
      tariffState.value = 'success'
    } catch {
      tariffState.value = 'error'
    }
  }

  async function loadTransactions() {
    if (transactions.value.length === 0) {
      transactionsState.value = 'loading'
    }
    try {
      const res = await billingClient.getTransactions()
      transactions.value = res.items
      transactionSummary.value = res.summary
      transactionsState.value = 'success'
    } catch {
      transactionsState.value = 'error'
    }
  }

  async function loadTransactionsWithRange(dateFrom: string, dateTo: string) {
      if (transactions.value.length === 0) {
          transactionsState.value = 'loading'
      }
      try {
          const res = await billingClient.getTransactions(20, 0, {
              startDate: dateFrom,
              endDate: dateTo,
          })
          transactions.value = res.items
          transactionSummary.value = res.summary
          transactionsState.value = 'success'
      } catch {
          transactionsState.value = 'error'
      }
  }

  async function loadTickets() {
    if (tickets.value.length === 0) {
      ticketsState.value = 'loading'
    }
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
    }
  }

  async function createTicket(payload: CreateSupportTicketPayload): Promise<void> {
    await supportClient.createTicket(payload)
    await loadTickets()
  }

  function initDashboard() {
    loadProfile()
    loadServices()
    loadServicesCatalog()
    loadTariff()
    loadTransactions()
  }

  function reset() {
    profileState.value = 'idle'
    profile.value = null
    servicesState.value = 'idle'
    services.value = []
    serviceToggleError.value = ''
    servicesCatalogState.value = 'idle'
    serviceCategories.value = []
    serviceCatalog.value = []
    tariffState.value = 'idle'
    tariff.value = null
    transactionsState.value = 'idle'
    transactions.value = []
    transactionSummary.value = { expenses: 0, topups: 0, total: 0 }
    ticketsState.value = 'idle'
    tickets.value = []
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
    }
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
    transactionsState, transactions, transactionSummary,
    ticketsState, tickets,
    activeTicketsCount,
    initDashboard, reset, createTicket, loadTickets, loadTransactions, loadTransactionsWithRange, toggleService, loadTariff, loadServicesCatalog,
  }
})
