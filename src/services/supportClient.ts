import http from "./http"

export type TicketStatus = "open" | "in_progress" | "closed"

export interface Ticket {
  id: number
  title: string
  createdAt: string
  status: TicketStatus
  category: string
}

const MOCK_TICKETS: Ticket[] = [
  {
    id: 1,
    title: "Нет подключения к интернету",
    createdAt: "2026-01-10",
    status: "open",
    category: "Технический вопрос",
  },
  {
    id: 2,
    title: "Вопрос по тарифному плану",
    createdAt: "2026-01-08",
    status: "in_progress",
    category: "Тарифы и услуги",
  },
  {
    id: 3,
    title: "Запрос на смену тарифа",
    createdAt: "2026-01-02",
    status: "closed",
    category: "Тарифы и услуги",
  },
]

async function withMockFallback<T>(apiCall: () => Promise<T>, mock: T): Promise<T> {
  try {
    return await apiCall()
  } catch {
    await new Promise((r) => setTimeout(r, 550))
    return mock
  }
}

export const supportClient = {
  getTickets(): Promise<Ticket[]> {
    return withMockFallback(
      async () => {
        const res = await http.get<Ticket[]>("/support/tickets")
        return res.data
      },
      MOCK_TICKETS,
    )
  },

  async createTicket(title: string, category: string): Promise<Ticket> {
    try {
      const res = await http.post<Ticket>("/support/tickets", { title, category })
      return res.data
    } catch {
      return {
        id: Date.now(),
        title,
        createdAt: new Date().toISOString().split("T")[0],
        status: "open",
        category,
      }
    }
  },
}
