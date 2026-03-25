import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { profileClient } from '@/services/profileClient'
import { billingClient } from '@/services/billingClient'
import { supportClient } from '@/services/supportClient'
import type { Profile, Service, Tariff, Transaction, Ticket } from '@/types/domain/profile'

export type LoadState = 'idle' | 'loading' | 'success' | 'error'

export const useDashboardStore = defineStore('dashboard', () => {

  const profileState = ref<LoadState>('idle')
  const profile = ref<Profile | null>(null)
  const servicesState = ref<LoadState>('idle')
  const services = ref<Service[]>([])
  const serviceToggleError = ref('')

  const tariffState = ref<LoadState>('idle')
  const tariff = ref<Tariff | null>(null)
  const transactionsState = ref<LoadState>('idle')
  const transactions = ref<Transaction[]>([])

  const ticketsState = ref<LoadState>('idle')
  const tickets = ref<Ticket[]>([])

  const activeTicketsCount = computed(
    () => tickets.value.filter(t => t.status !== 'closed').length,
  )

  async function loadProfile() {
    profileState.value = 'loading'
    const result = await profileClient.getProfile()
    profile.value = result.data

    if (result.ok || result.status === 'not_found') {
      profileState.value = 'success'
      return
    }

    profileState.value = 'error'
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

  async function loadTariff() {
    tariffState.value = 'loading'
    try {
      tariff.value = await billingClient.getTariff()
      tariffState.value = 'success'
    } catch {
      tariffState.value = 'error'
    }
  }

  async function loadTransactions() {
    transactionsState.value = 'loading'
    try {
      transactions.value = await billingClient.getTransactions()
      transactionsState.value = 'success'
    } catch {
      transactionsState.value = 'error'
    }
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
    }
  }

  async function createTicket(title: string, category: string): Promise<void> {
    const ticket = await supportClient.createTicket(title, category)
    tickets.value.unshift(ticket)
  }

  function initDashboard() {
    if (profileState.value === 'idle' || profileState.value === 'error') loadProfile()
    if (servicesState.value === 'idle' || servicesState.value === 'error') loadServices()
    if (tariffState.value === 'idle' || tariffState.value === 'error') loadTariff()
    if (transactionsState.value === 'idle' || transactionsState.value === 'error') loadTransactions()
    if (ticketsState.value === 'idle' || ticketsState.value === 'error') loadTickets()
  }

  return {
    profileState, profile,
    servicesState, services,
    serviceToggleError,
    tariffState, tariff,
    transactionsState, transactions,
    ticketsState, tickets,
    activeTicketsCount,
    initDashboard, createTicket, loadTickets, toggleService, loadTariff,
  }
})
