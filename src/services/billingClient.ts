import http from '@/services/http'
import type { TariffDTO, TransactionDTO } from '@/types/api/dto'
import type { Tariff, Transaction } from '@/types/domain/profile'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const MOCK_TARIFF: Tariff = {
  name:  'Безлимит PRO',
  until: '15.12.2026',
  price: 500,
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 1, date: '15.01.2026', desc: 'Пополнение баланса',                   amount:  500 },
  { id: 2, date: '13.01.2026', desc: 'Списание за тариф «Безлимит PRO»',    amount: -500 },
  { id: 3, date: '13.01.2026', desc: 'Облачное хранилище',                   amount: -100 },
  { id: 4, date: '10.01.2026', desc: 'Доп. пакет интернета',                 amount: -150 },
  { id: 5, date: '05.01.2026', desc: 'Пополнение баланса',                   amount: 1000 },
]

function mapTariff(dto: TariffDTO): Tariff {
  return {
    name:  dto.name,
    until: dto.valid_until,
    price: dto.price,
  }
}

function mapTransaction(dto: TransactionDTO): Transaction {
  return {
    id:     dto.id,
    date:   dto.date,
    desc:   dto.description,
    amount: dto.amount,
  }
}

export const billingClient = {
  async getTariff(): Promise<Tariff> {
    if (USE_MOCK) { await delay(700); return MOCK_TARIFF }
    const res = await http.get<TariffDTO>('/billing/tariff')
    return mapTariff(res.data)
  },

  async getTransactions(): Promise<Transaction[]> {
    if (USE_MOCK) { await delay(650); return MOCK_TRANSACTIONS }
    const res = await http.get<TransactionDTO[]>('/billing/transactions')
    return res.data.map(mapTransaction)
  },
}

export type { Tariff, Transaction }
