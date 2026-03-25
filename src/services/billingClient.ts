import { profileClient } from '@/services/profileClient'
import type { Tariff, TariffPlan, Transaction } from '@/types/domain/profile'

export const billingClient = {
  async getTariff(): Promise<Tariff | null> {
    const result = await profileClient.getTariff()
    if (result.ok || result.status === 'not_found') {
      return result.data
    }

    throw new Error('tariff_unavailable')
  },

  async getTransactions(): Promise<Transaction[]> {
    const result = await profileClient.getTransactions({ page: 0, size: 5 })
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
}

export type { Tariff, TariffPlan, Transaction }
