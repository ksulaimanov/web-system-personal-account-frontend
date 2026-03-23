import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { profileClient } from '../services/profileClient'
import { billingClient } from '../services/billingClient'
import { supportClient } from '../services/supportClient'
import type { Profile, Service, Tariff, Transaction, Ticket } from '../types/domain/profile'

export type LoadState = 'idle' | 'loading' | 'success' | 'error'

export const useDashboardStore = defineStore('dashboard', () => {

  const profileState = ref<LoadState>('idle')
  const profile = ref<Profile | null>(null)
  const servicesState = ref<LoadState>('idle')
  const services = ref<Service[]>([])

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
    try {
      profile.value = await profileClient.getProfile()
      profileState.value = 'success'
    } catch {
      profileState.value = 'error'
    }
  }

  async function loadServices() {
    servicesState.value = 'loading'
    try {
      services.value     = await profileClient.getServices()
      servicesState.value = 'success'
    } catch {
      servicesState.value = 'error'
    }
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

    const previousState = service.enabled
    service.enabled = !previousState

    try {
      await profileClient.toggleService(id, service.enabled)
    } catch {
      service.enabled = previousState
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
    tariffState, tariff,
    transactionsState, transactions,
    ticketsState, tickets,
    activeTicketsCount,
    initDashboard, createTicket, loadTickets, toggleService, loadTariff,
  }
})
