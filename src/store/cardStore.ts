import { defineStore } from "pinia"
import { ref, computed } from "vue"
import { profileClient, type Profile } from "@/services/profileClient"
import { billingClient, type Tariff, type Transaction } from "@/services/billingClient"
import { supportClient, type Ticket } from "@/services/supportClient"
import type { CreateSupportTicketPayload } from "@/services/supportClient"

type LoadState = "idle" | "loading" | "success" | "error"

export const useCardStore = defineStore("card", () => {
  const profileState = ref<LoadState>("idle")
  const profile = ref<Profile | null>(null)

  const tariffState = ref<LoadState>("idle")
  const tariff = ref<Tariff | null>(null)
  const transactionsState = ref<LoadState>("idle")
  const transactions = ref<Transaction[]>([])


  const ticketsState = ref<LoadState>("idle")
  const tickets = ref<Ticket[]>([])

  const activeTicketsCount = computed(
    () => tickets.value.filter((t) => t.status === "open" || t.status === "in_progress").length,
  )

  async function loadProfile() {
    profileState.value = "loading"
    const result = await profileClient.getProfile()
    profile.value = result.data

    if (result.ok || result.status === "not_found") {
      profileState.value = "success"
      return
    }

    profileState.value = "error"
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

  async function createTicket(payload: CreateSupportTicketPayload) {
    await supportClient.createTicket(payload)
    await loadTickets()
  }

  function initCard() {
    if (profileState.value === 'idle' || profileState.value === 'error') loadProfile()
    if (tariffState.value === 'idle' || tariffState.value === 'error') loadTariff()
    if (transactionsState.value === 'idle' || transactionsState.value === 'error') loadTransactions()
    if (ticketsState.value === 'idle' || ticketsState.value === 'error') loadTickets()
  }

  return {
    profileState,
    profile,
    tariffState,
    tariff,
    transactionsState,
    transactions,
    ticketsState,
    tickets,
    activeTicketsCount,
    initCard,
    createTicket,
    loadTickets,
  }
})
