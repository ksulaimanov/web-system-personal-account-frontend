import axios from 'axios'
import { defineStore } from 'pinia'
import { reactive } from 'vue'
import { useDashboardStore } from '@/store/dashboardStore'
import { supportClient, type SupportTicketDetails } from '@/services/supportClient'

export type TicketDetailsState = 'idle' | 'loading' | 'success' | 'error' | 'not_found'

export const useSupportTicketsStore = defineStore('support-tickets', () => {
  const detailsById = reactive<Record<string, SupportTicketDetails>>({})
  const stateById = reactive<Record<string, TicketDetailsState>>({})
  const errorById = reactive<Record<string, string>>({})

  function getTicketDetails(ticketId: string): SupportTicketDetails | null {
    return detailsById[ticketId] ?? null
  }

  function getTicketState(ticketId: string): TicketDetailsState {
    return stateById[ticketId] ?? 'idle'
  }

  function getTicketError(ticketId: string): string {
    return errorById[ticketId] ?? ''
  }

  async function loadTicketDetails(ticketId: string, force = false): Promise<void> {
    if (!ticketId) return

    if (!force && detailsById[ticketId]) {
      stateById[ticketId] = 'success'
      return
    }

    stateById[ticketId] = 'loading'
    errorById[ticketId] = ''

    try {
      const data = await supportClient.getTicketDetails(ticketId)
      detailsById[ticketId] = data
      stateById[ticketId] = 'success'
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        stateById[ticketId] = 'not_found'
        return
      }

      stateById[ticketId] = 'error'
      errorById[ticketId] = 'Не удалось загрузить заявку.'
    }
  }

  async function rateTicket(ticketId: string, rating: number): Promise<void> {
    const details = detailsById[ticketId]
    if (!details) {
      throw new Error('ticket_not_loaded')
    }

    const savedRating = await supportClient.rateTicket(ticketId, rating)

    detailsById[ticketId] = { ...details, rating: savedRating }

    const dashboardStore = useDashboardStore()
    const ticket = dashboardStore.tickets.find(t => t.id === ticketId)

    if (ticket) {
      ticket.rating = savedRating
    }
  }

  return {
    getTicketDetails,
    getTicketState,
    getTicketError,
    loadTicketDetails,
    rateTicket,
  }
})
