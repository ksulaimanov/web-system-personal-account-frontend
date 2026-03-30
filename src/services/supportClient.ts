import { profileClient } from '@/services/profileClient'
import http from '@/services/http'
import type { Ticket, TicketStatus } from '@/types/domain/profile'

export type SupportIssueType = 'TECH' | 'TARIFF' | 'FINANCE' | 'OTHER'
export type SupportFinanceType = 'REFUND' | 'DEBIT_ERROR' | 'BILL_QUESTION'
export type SupportTechPriority = 'HIGH' | 'MEDIUM' | 'LOW'

export interface CreateSupportTicketPayload {
  subject: string
  description: string
  issueType: SupportIssueType
  financeType?: SupportFinanceType
  priority?: SupportTechPriority
}

interface SupportTicketResponseDTO {
  id: string | number
  ticketId?: string | number
  subject?: string
  title?: string
  createdAt?: string
  created_at?: string
  updatedAt?: string
  updated_at?: string
  status?: string
  category?: string
  issueType?: string
  jiraIssueKey?: string
}

interface SupportTicketCreateResponseDTO {
  ticketId: string | number
}

function mapTicketStatus(status: string): TicketStatus {
  const normalized = status.trim().toLowerCase()

  if (
    normalized.includes('resolved')
    || normalized.includes('реш')
  ) {
    return 'resolved'
  }

  if (
    normalized.includes('close')
    || normalized.includes('closed')
    || normalized.includes('done')
    || normalized.includes('закры')
  ) {
    return 'closed'
  }

  if (
    normalized.includes('progress')
    || normalized.includes('process')
    || normalized.includes('work')
    || normalized.includes('обработ')
    || normalized.includes('в работе')
  ) {
    return 'in_progress'
  }

  return 'open'
}

function normalizeDate(raw: string | undefined): string {
  if (!raw) return ''
  return raw.includes('T') ? raw.split('T')[0] : raw
}

function mapTicket(dto: SupportTicketResponseDTO): Ticket {
  const createdAt = normalizeDate(dto.createdAt ?? dto.created_at)
  const updatedAt = normalizeDate(dto.updatedAt ?? dto.updated_at)

  return {
    id:        String(dto.id ?? dto.ticketId ?? ''),
    title:     dto.subject ?? dto.title ?? 'Без темы',
    createdAt,
    status:    mapTicketStatus(dto.status ?? 'open'),
    category:  dto.category ?? dto.issueType ?? 'SUPPORT',
    updatedAt,
    jiraIssueKey: dto.jiraIssueKey ?? null,
  }
}

export const supportClient = {
  async getTickets(): Promise<Ticket[]> {
    try {
      const res = await http.get<SupportTicketResponseDTO[]>('/support/tickets')
      if (!Array.isArray(res.data)) return []
      return res.data.map(mapTicket)
    } catch {
      const result = await profileClient.getTickets()
      if (result.ok || result.status === 'not_found') {
        return result.data
      }

      throw new Error('tickets_unavailable')
    }
  },

  async createTicket(payload: CreateSupportTicketPayload): Promise<string> {
    const res = await http.post<SupportTicketCreateResponseDTO>('/support/tickets', payload)
    return String(res.data.ticketId)
  },
}

export type { Ticket, TicketStatus }
