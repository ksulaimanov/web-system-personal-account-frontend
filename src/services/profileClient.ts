import http from './http'
import type { BalanceDTO, ServiceDTO } from '../types/api/dto'
import type { Profile, Service } from '../types/domain/profile'

function mapProfile(dto: BalanceDTO): Profile {
  return {
    contractNumber: '—',
    balance:        dto.amount ?? 0,
    fullName:       '',
  }
}

function mapService(dto: ServiceDTO): Service {
  return {
    id:      dto.id,
    title:   dto.name,
    desc:    dto.description ?? '',
    enabled: true,
    price:   dto.price ?? null,
    currency: dto.currency ?? null,
  }
}

export const profileClient = {
  async getProfile(): Promise<Profile> {
    const res = await http.get<BalanceDTO>('/profile/balance')
    return mapProfile(res.data)
  },

  async getServices(): Promise<Service[]> {
    const res = await http.get<ServiceDTO[]>('/profile/services')
    return res.data.map(mapService)
  },

  async toggleService(id: string, enabled: boolean): Promise<void> {
    await http.patch(`/profile/services/${id}`, { enabled })
  },
}

export type { Profile, Service }
