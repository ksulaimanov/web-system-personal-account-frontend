import http from './http'
import { profileClient } from './profileClient'
import type { Ticket, TicketStatus } from '../types/domain/profile'
import http from '@/services/http'
import type { TicketDTO, CreateTicketRequestDTO } from '@/types/api/dto'
import type { Ticket, TicketStatus } from '@/types/domain/profile'

interface SupportTicketResponseDTO {
  id: string | number
  subject?: string
  title?: string
  createdAt?: string
  created_at?: string
  status?: string
  category?: string
}

function mapTicketStatus(status: string): TicketStatus {
  const normalized = status.toLowerCase()

  if (normalized.includes('close') || normalized.includes('done') || normalized.includes('resolved')) {
    return 'closed'
  }

  if (normalized.includes('progress') || normalized.includes('process') || normalized.includes('work')) {
    return 'in_progress'
  }

  return 'open'
}

function mapTicket(dto: SupportTicketResponseDTO): Ticket {
  const rawDate = dto.createdAt ?? dto.created_at ?? ''
  const createdAt = rawDate.includes('T') ? rawDate.split('T')[0] : rawDate

  return {
    id:        String(dto.id),
    title:     dto.subject ?? dto.title ?? 'Без темы',
    createdAt,
    status:    mapTicketStatus(dto.status ?? 'open'),
    category:  dto.category ?? 'Поддержка',
  }
}

export const supportClient = {
  async getTickets(): Promise<Ticket[]> {
    const result = await profileClient.getTickets()
    if (result.ok || result.status === 'not_found') {
      return result.data
    }

    throw new Error('tickets_unavailable')
  },

  async createTicket(title: string, category: string): Promise<Ticket> {
    const res = await http.post<SupportTicketResponseDTO>('/support/tickets', { title, category })
    return mapTicket(res.data)
  },
}

export type { Ticket, TicketStatus }
