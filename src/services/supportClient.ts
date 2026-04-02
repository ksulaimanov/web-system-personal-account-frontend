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

export interface SupportTicketDetails {
  id: string
  title: string
  description: string | null
  category: string | null
  status: TicketStatus
  createdAt: string
  updatedAt: string
  resolution: string | null
  rating: number | null
}

interface SupportTicketResponseDTO {
  id: string | number
  ticketId?: string | number
  subject?: string
  title?: string
  description?: string
  createdAt?: string
  created_at?: string
  updatedAt?: string
  updated_at?: string
  status?: string
  category?: string
  issueType?: string
  jiraIssueKey?: string
  rating?: number | string | null
}

interface SupportTicketDetailsDTO {
  ticketId?: string | number
  id?: string | number
  status?: string
  techComment?: string
  description?: string
  subject?: string
  title?: string
  category?: string
  createdAt?: string
  updatedAt?: string
  created_at?: string
  updated_at?: string
  rating?: number | string | null
}

interface SupportTicketRateResponseDTO {
  ticketId?: string | number
  rating?: number | string | null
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

function normalizeRating(raw: number | string | null | undefined): number | null {
  if (raw === null || raw === undefined || raw === '') return null
  const parsed = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(parsed)) return null
  const bounded = Math.round(parsed)
  if (bounded < 1 || bounded > 5) return null
  return bounded
}

function mapTicket(dto: SupportTicketResponseDTO): Ticket {
  const createdAt = normalizeDate(dto.createdAt ?? dto.created_at)
  const updatedAt = normalizeDate(dto.updatedAt ?? dto.updated_at)

  return {
    id:        String(dto.id ?? dto.ticketId ?? ''),
    title:     dto.subject ?? dto.title ?? 'Без темы',
    description: dto.description ?? null,
    createdAt,
    status:    mapTicketStatus(dto.status ?? 'open'),
    category:  dto.category ?? dto.issueType ?? 'SUPPORT',
    updatedAt,
    jiraIssueKey: dto.jiraIssueKey ?? null,
    rating: normalizeRating(dto.rating),
  }
}

function mapTicketDetails(dto: SupportTicketDetailsDTO, fallbackId: string): SupportTicketDetails {
  const createdAt = dto.createdAt ?? dto.created_at ?? ''
  const updatedAt = dto.updatedAt ?? dto.updated_at ?? createdAt

  return {
    id: String(dto.ticketId ?? dto.id ?? fallbackId),
    title: dto.subject ?? dto.title ?? 'Без темы',
    description: dto.description ?? null,
    category: dto.category ?? null,
    status: mapTicketStatus(dto.status ?? 'open'),
    createdAt,
    updatedAt,
    resolution: dto.techComment ?? null,
    rating: normalizeRating(dto.rating),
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

  async getTicketDetails(ticketId: string): Promise<SupportTicketDetails> {
    const res = await http.get<SupportTicketDetailsDTO>(`/support/tickets/${ticketId}`)
    return mapTicketDetails(res.data ?? {}, ticketId)
  },

  async rateTicket(ticketId: string, rating: number): Promise<number> {
    const bounded = Math.max(1, Math.min(5, Math.round(rating)))
    const res = await http.post<SupportTicketRateResponseDTO>(
      `/support/tickets/${ticketId}/rate`,
      { rating: bounded },
    )

    return normalizeRating(res.data?.rating) ?? bounded
  },
}

export type { Ticket, TicketStatus }
