import http from "./http"

export interface ProfileData {
  contractNumber: string
  balance: number
  fullName: string
}

export interface ServiceItem {
  id: number
  title: string
  desc: string
  enabled: boolean
}

const MOCK_PROFILE: ProfileData = {
  contractNumber: "+996 700 100 200",
  balance: 451,
  fullName: "Иванов Иван Иванович",
}

const MOCK_SERVICES: ServiceItem[] = [
  { id: 1, title: "Интернет 100 Мбит", desc: "Базовый доступ", enabled: true },
  { id: 2, title: "Мобильный интернет", desc: "20 ГБ в месяц", enabled: true },
  { id: 3, title: "Облачное хранилище", desc: "50 ГБ в облаке", enabled: false },
  { id: 4, title: "Антивирус Pro", desc: "Защита устройств", enabled: true },
]

async function withMockFallback<T>(apiCall: () => Promise<T>, mock: T): Promise<T> {
  try {
    return await apiCall()
  } catch {
    await new Promise((r) => setTimeout(r, 600))
    return mock
  }
}

export const profileClient = {
  getProfile(): Promise<ProfileData> {
    return withMockFallback(
      async () => {
        const res = await http.get<ProfileData>("/profile")
        return res.data
      },
      MOCK_PROFILE,
    )
  },

  getServices(): Promise<ServiceItem[]> {
    return withMockFallback(
      async () => {
        const res = await http.get<ServiceItem[]>("/profile/services")
        return res.data
      },
      MOCK_SERVICES,
    )
  },

  async toggleService(id: number, enabled: boolean): Promise<void> {
    try {
      await http.patch(`/profile/services/${id}`, { enabled })
    } catch {
    }
  },
}
