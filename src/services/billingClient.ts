import http from '@/services/http'
import { profileClient } from '@/services/profileClient'
import type { Tariff, TariffPlan, Transaction, TransactionsResult } from '@/types/domain/profile'
import type { AxiosResponse } from 'axios'

export interface TransactionDateRange {
  startDate?: string
  endDate?: string
}

function toDateTimeString(date: Date): string {
  const y  = date.getFullYear()
  const mo = String(date.getMonth() + 1).padStart(2, '0')
  const d  = String(date.getDate()).padStart(2, '0')
  const h  = String(date.getHours()).padStart(2, '0')
  const mi = String(date.getMinutes()).padStart(2, '0')
  const s  = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${mo}-${d} ${h}:${mi}:${s}`
}

function defaultDateRange(): Required<TransactionDateRange> {
  const now = new Date() 
  
  const endOfToday = new Date(now) 
  endOfToday.setHours(23, 59, 59, 0) 

  const startOfFrom = new Date(now) 
  startOfFrom.setDate(startOfFrom.getDate() - 30) 
  startOfFrom.setHours(0, 0, 0, 0) 
  
  return { 
    startDate: toDateTimeString(startOfFrom), 
    endDate: toDateTimeString(endOfToday)
  }
}

export const billingClient = {
  async getTariff(): Promise<Tariff | null> {
    const result = await profileClient.getTariff()
    if (result.ok || result.status === 'not_found') {
      return result.data
    }
    throw new Error('tariff_unavailable')
  },

  async getTransactions(size = 20, page = 0, range?: TransactionDateRange): Promise<TransactionsResult> {
    const { startDate, endDate } =
      range?.startDate && range?.endDate ? range : defaultDateRange()

    const result = await profileClient.getTransactions({ page, size, startDate, endDate })

    if (result.ok || result.status === 'not_found') {
      return result.data
    }
    throw new Error('transactions_unavailable')
  },

  async getAvailableTariffs(): Promise<TariffPlan[]> {
    const result = await profileClient.getAvailableTariffs()
    if (result.ok || result.status === 'not_found') {
      return result.data
    }
    throw new Error('available_tariffs_unavailable')
  },

  async changeTariff(tariffId: string): Promise<void> {
    const result = await profileClient.changeTariff(tariffId)
    if (!result.ok) {
      throw new Error('tariff_change_failed')
    }
  },

  async exportTransactions(range?: TransactionDateRange): Promise<AxiosResponse<Blob>> {
    const { startDate, endDate } =
      range?.startDate && range?.endDate ? range : defaultDateRange()

    return http.post('/transactions/export', { startDate, endDate }, {
      responseType: 'blob',
    })
  },
}

export type { Tariff, TariffPlan, Transaction, TransactionsResult }
