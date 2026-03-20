import http from './http'
import type { ProfileDTO, ServiceDTO } from '../types/api/dto'
import type { Profile, Service } from '../types/domain/profile'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const MOCK_PROFILE: Profile = {
  contractNumber: '+996 700 100 200',
  balance: 451,
  fullName: 'Иванов Иван Иванович',
}

const MOCK_SERVICES: Service[] = [
  { id: 1, title: 'Интернет 100 Мбит',  desc: 'Базовый доступ',    enabled: true  },
  { id: 2, title: 'Мобильный интернет', desc: '20 ГБ в месяц',     enabled: true  },
  { id: 3, title: 'Облачное хранилище', desc: '50 ГБ в облаке',    enabled: false },
  { id: 4, title: 'Антивирус Pro',      desc: 'Защита устройств',  enabled: true  },
]

function mapProfile(dto: ProfileDTO): Profile {
  return {
    contractNumber: dto.contract_number,
    balance:        dto.balance_amount ?? 0,
    fullName:       dto.full_name ?? '',
  }
}

function mapService(dto: ServiceDTO): Service {
  return {
    id:      dto.id,
    title:   dto.title,
    desc:    dto.description ?? '',
    enabled: dto.enabled,
  }
}

export const profileClient = {
  async getProfile(): Promise<Profile> {
    if (USE_MOCK) { await delay(600); return MOCK_PROFILE }
    const res = await http.get<ProfileDTO>('/profile')
    return mapProfile(res.data)
  },

  async getServices(): Promise<Service[]> {
    if (USE_MOCK) { await delay(500); return MOCK_SERVICES }
    const res = await http.get<ServiceDTO[]>('/profile/services')
    return res.data.map(mapService)
  },

  async toggleService(id: number, enabled: boolean): Promise<void> {
    if (USE_MOCK) { await delay(200); return }
    await http.patch(`/profile/services/${id}`, { enabled })
  },
}

export type { Profile, Service }
