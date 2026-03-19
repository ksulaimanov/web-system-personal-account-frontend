import { defineStore } from "pinia"
import { ref, computed } from "vue"
import { profileClient, type ProfileData, type ServiceItem } from "../services/profileClient"
import { billingClient, type TariffData, type Transaction } from "../services/billingClient"
import { supportClient, type Ticket } from "../services/supportClient"

type LoadState = "idle" | "loading" | "success" | "error"

export const useCardStore = defineStore("card", () => {
  const profileState = ref<LoadState>("idle")
  const profile = ref<ProfileData | null>(null)
  const services = ref<ServiceItem[]>([])
  const servicesState = ref<LoadState>("idle")

  const tariffState = ref<LoadState>("idle")
  const tariff = ref<TariffData | null>(null)
  const transactionsState = ref<LoadState>("idle")
  const transactions = ref<Transaction[]>([])


  const ticketsState = ref<LoadState>("idle")
  const tickets = ref<Ticket[]>([])

  const activeTicketsCount = computed(
    () => tickets.value.filter((t) => t.status !== "closed").length,
  )

  async function loadProfile() {
    profileState.value = "loading"
    try {
      profile.value = await profileClient.getProfile()
      profileState.value = "success"
    } catch {
      profileState.value = "error"
    }
  }

  async function loadServices() {
    servicesState.value = "loading"
    try {
      services.value = await profileClient.getServices()
      servicesState.value = "success"
    } catch {
      servicesState.value = "error"
    }
  }

  async function toggleService(id: number) {
    const svc = services.value.find((s) => s.id === id)
    if (!svc) return
    svc.enabled = !svc.enabled
    await profileClient.toggleService(id, svc.enabled)
  }

  async function loadTariff() {
    tariffState.value = "loading"
    try {
      tariff.value = await billingClient.getTariff()
      tariffState.value = "success"
    } catch {
      tariffState.value = "error"
    }
  }

  async function loadTransactions() {
    transactionsState.value = "loading"
    try {
      transactions.value = await billingClient.getTransactions()
      transactionsState.value = "success"
    } catch {
      transactionsState.value = "error"
    }
  }

  async function loadTickets() {
    ticketsState.value = "loading"
    try {
      tickets.value = await supportClient.getTickets()
      ticketsState.value = "success"
    } catch {
      ticketsState.value = "error"
    }
  }

  async function createTicket(title: string, category: string) {
    const ticket = await supportClient.createTicket(title, category)
    tickets.value.unshift(ticket)
  }

  function initCard() {
    if (profileState.value === 'idle' || profileState.value === 'error') loadProfile()
    if (servicesState.value === 'idle' || servicesState.value === 'error') loadServices()
    if (tariffState.value === 'idle' || tariffState.value === 'error') loadTariff()
    if (transactionsState.value === 'idle' || transactionsState.value === 'error') loadTransactions()
    if (ticketsState.value === 'idle' || ticketsState.value === 'error') loadTickets()
  }

  return {
    profileState,
    profile,
    servicesState,
    services,
    tariffState,
    tariff,
    transactionsState,
    transactions,
    ticketsState,
    tickets,
    activeTicketsCount,
    initCard,
    toggleService,
    createTicket,
    loadTickets,
  }
})
