export interface Profile {
  contractNumber: string
  balance: number
  fullName: string
}

export interface Service {
  id: number
  title: string
  desc: string
  enabled: boolean
}

export interface Tariff {
  name: string
  until: string
  price: number
}

export interface Transaction {
  id: number
  date: string
  desc: string
  amount: number
}

export type TicketStatus = 'open' | 'in_progress' | 'closed'

export interface Ticket {
  id: number
  title: string
  createdAt: string
  status: TicketStatus
  category: string
}
