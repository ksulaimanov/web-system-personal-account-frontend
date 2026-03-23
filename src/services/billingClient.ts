import http from './http'
import type { PageResponseDTO, TariffDTO, TariffPlanDTO, TransactionDTO } from '../types/api/dto'
import type { Tariff, TariffPlan, Transaction } from '../types/domain/profile'

const dateFormatter = new Intl.DateTimeFormat('ru-RU')

function formatDate(value: string): string {
  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  return dateFormatter.format(parsed)
}

function mapTariff(dto: TariffDTO): Tariff {
  return {
    name:  dto.name,
    until: dto.nextChargeDate ? formatDate(dto.nextChargeDate) : '—',
    price: dto.cost,
  }
}

function mapTransaction(dto: TransactionDTO): Transaction {
  return {
    id:     dto.id,
    date:   formatDate(dto.date),
    desc:   dto.description,
    amount: dto.amount,
    currency: dto.currency,
  }
}

function mapTariffPlan(dto: TariffPlanDTO): TariffPlan {
  return {
    id: String(dto.id),
    name: dto.name,
    description: dto.description ?? '',
    cost: dto.cost,
  }
}

export const billingClient = {
  async getTariff(): Promise<Tariff | null> {
    const res = await http.get<TariffDTO | null>('/profile/tariff', {
      validateStatus: (status) => status === 200 || status === 204,
    })

    if (res.status === 204 || !res.data) {
      return null
    }

    return mapTariff(res.data)
  },

  async getTransactions(): Promise<Transaction[]> {
    const res = await http.get<PageResponseDTO<TransactionDTO>>('/profile/transactions', {
      params: {
        page: 0,
        size: 5,
      },
    })

    return res.data.items.map(mapTransaction)
  },

  async getAvailableTariffs(): Promise<TariffPlan[]> {
    const res = await http.get<TariffPlanDTO[]>('/profile/tariff/available')
    return res.data.map(mapTariffPlan)
  },

  async changeTariff(tariffId: string): Promise<void> {
    await http.post('/profile/tariff-change-requests', { tariffId })
  },
}

export type { Tariff, TariffPlan, Transaction }
