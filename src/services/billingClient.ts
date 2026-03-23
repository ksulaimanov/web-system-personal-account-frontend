import http from './http'
import type { PageResponseDTO, TariffDTO, TransactionDTO } from '../types/api/dto'
import type { Tariff, Transaction } from '../types/domain/profile'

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
}

export type { Tariff, Transaction }
