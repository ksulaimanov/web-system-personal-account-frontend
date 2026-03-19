import http from "./http"

export interface TariffData {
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

const MOCK_TARIFF: TariffData = {
  name: "Безлимит PRO",
  until: "15.12.2026",
  price: 500,
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 1, date: "15.01.2026", desc: "Пополнение баланса", amount: 500 },
  { id: 2, date: "13.01.2026", desc: "Списание за тариф «Безлимит PRO»", amount: -500 },
  { id: 3, date: "13.01.2026", desc: "Облачное хранилище", amount: -100 },
  { id: 4, date: "10.01.2026", desc: "Доп. пакет интернета", amount: -150 },
  { id: 5, date: "05.01.2026", desc: "Пополнение баланса", amount: 1000 },
]

async function withMockFallback<T>(apiCall: () => Promise<T>, mock: T): Promise<T> {
  try {
    return await apiCall()
  } catch {
    await new Promise((r) => setTimeout(r, 700))
    return mock
  }
}

export const billingClient = {
  getTariff(): Promise<TariffData> {
    return withMockFallback(
      async () => {
        const res = await http.get<TariffData>("/billing/tariff")
        return res.data
      },
      MOCK_TARIFF,
    )
  },

  getTransactions(): Promise<Transaction[]> {
    return withMockFallback(
      async () => {
        const res = await http.get<Transaction[]>("/billing/transactions")
        return res.data
      },
      MOCK_TRANSACTIONS,
    )
  },
}
