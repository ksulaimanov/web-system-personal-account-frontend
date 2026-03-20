export interface ProfileDTO {
  contract_number: string
  balance_amount: number | null
  full_name: string | null
}

export interface ServiceDTO {
  id: number
  title: string
  description: string | null
  enabled: boolean
}

export interface ApiErrorResponse {
  code?: string
  message?: string
}

export interface ToggleServiceDTO {
  enabled: boolean
}

export interface TariffDTO {
  name: string
  valid_until: string
  price: number
}

export interface TransactionDTO {
  id: number
  date: string
  description: string
  amount: number
}

export type TicketStatusDTO = 'open' | 'in_progress' | 'closed'

export interface TicketDTO {
  id: number
  title: string
  created_at: string
  status: TicketStatusDTO
  category: string
}

export interface CreateTicketRequestDTO {
  title: string
  category: string
}
