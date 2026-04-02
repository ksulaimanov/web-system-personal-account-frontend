export interface Profile {
  contractNumber: string
  balance: number
  fullName: string
}

export interface Service {
  id: string
  title: string
  desc: string
  enabled: boolean
  price: number | null
  currency: string | null
}

export interface ServiceCategory {
  id: string
  name: string
}

export interface ServiceCatalogItem extends Service {
  categoryId: string | null
  categoryName: string | null
}

export interface Tariff {
  name: string
  until: string
  price: number
}

export interface Transaction {
  id: string
  date: string
  desc: string
  amount: number
  currency: string
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'

export interface Ticket {
  id: string
  title: string
  description?: string | null
  createdAt: string
  status: TicketStatus
  category: string
  updatedAt?: string
  jiraIssueKey?: string | null
  rating?: number | null
}


export interface TariffPlan {
  id: string
  name: string
  description: string
  cost: number
}
