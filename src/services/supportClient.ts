import http from '@/services/http'
import type { TicketDTO, CreateTicketRequestDTO } from '@/types/api/dto'
import type { Ticket, TicketStatus } from '@/types/domain/profile'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const MOCK_TICKETS: Ticket[] = [
  { id: 1, title: 'Нет подключения к интернету',  createdAt: '2026-01-10', status: 'open',        category: 'Технический вопрос' },
  { id: 2, title: 'Вопрос по тарифному плану',    createdAt: '2026-01-08', status: 'in_progress', category: 'Тарифы и услуги'    },
  { id: 3, title: 'Запрос на смену тарифа',       createdAt: '2026-01-02', status: 'closed',      category: 'Тарифы и услуги'    },
]

function mapTicket(dto: TicketDTO): Ticket {
  return {
    id:        dto.id,
    title:     dto.title,
    createdAt: dto.created_at,
    status:    dto.status as TicketStatus,
    category:  dto.category,
  }
}

export const supportClient = {
  async getTickets(): Promise<Ticket[]> {
    if (USE_MOCK) { await delay(550); return MOCK_TICKETS }
    const res = await http.get<TicketDTO[]>('/support/tickets')
    return res.data.map(mapTicket)
  },

  async createTicket(title: string, category: string): Promise<Ticket> {
    if (USE_MOCK) {
      await delay(400)
      return {
        id:        Date.now(),
        title,
        createdAt: new Date().toISOString().split('T')[0],
        status:    'open',
        category,
      }
    }
    const body: CreateTicketRequestDTO = { title, category }
    const res = await http.post<TicketDTO>('/support/tickets', body)
    return mapTicket(res.data)
  },
}

export type { Ticket, TicketStatus }
