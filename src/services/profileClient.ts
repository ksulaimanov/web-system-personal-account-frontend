import axios, { type AxiosResponse } from 'axios'
import http from '@/services/http'
import type {
  ApiErrorResponse,
  BalanceDTO,
  OpenTicketDTO,
  PageResponseDTO,
  ProfileResponseDTO,
  TariffDTO,
  TariffPlanDTO,
  TransactionDTO,
} from '@/types/api/dto'
import type {
  ServiceAvailableDTO,
  ServiceCategoryDTO as ServicesCategoryDTO,
  ServiceEnabledDTO,
} from '@/types/api/services'
import type {
  Profile,
  Service,
  ServiceCatalogItem,
  ServiceCategory,
  Tariff,
  TariffPlan,
  Ticket,
  TicketStatus,
  Transaction,
} from '@/types/domain/profile'

export type ProfileClientStatus =
  | 'ok'
  | 'unauthorized'
  | 'not_found'
  | 'client_error'
  | 'server_error'
  | 'network_error'

export interface ProfileClientResult<T> {
  data: T
  httpStatus: number
  status: ProfileClientStatus
  ok: boolean
  error: ApiErrorResponse | null
}

export interface ProfileCrudPayload {
  contractNumber?: string
  fullName?: string
}

export interface TransactionQueryParams {
  page?: number
  size?: number
  from?: string
  to?: string
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU')

function formatDate(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }
  return dateFormatter.format(parsed)
}

function mapProfileFromBalance(balance: BalanceDTO | null | undefined): Profile | null {
  if (!balance) {
    return null
  }

  return {
    contractNumber: '—',
    balance: balance.amount ?? 0,
    fullName: '',
  }
}

function mapService(dto: ServiceEnabledDTO): Service {
  return {
    id: String(dto.id),
    title: dto.title,
    desc: dto.subTitle ?? '',
    enabled: true,
    price: dto.cost ?? null,
    currency: null,
  }
}

function mapServiceCatalogItem(
  dto: ServiceEnabledDTO | ServiceAvailableDTO,
  enabled: boolean,
): ServiceCatalogItem {
  return {
    id: String(dto.id),
    title: dto.title,
    desc: dto.subTitle ?? '',
    enabled,
    price: dto.cost ?? null,
    currency: null,
    categoryId: dto.categoryId !== null && dto.categoryId !== undefined ? String(dto.categoryId) : null,
    categoryName: null,
  }
}

function mapServiceCategory(dto: ServicesCategoryDTO): ServiceCategory {
  return {
    id: String(dto.id),
    name: dto.title,
  }
}

function mapTariff(dto: TariffDTO): Tariff {
  return {
    name: dto.name,
    until: dto.nextChargeDate ? formatDate(dto.nextChargeDate) : '—',
    price: dto.cost,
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

function mapTransaction(dto: TransactionDTO): Transaction {
  return {
    id: dto.id,
    date: formatDate(dto.date),
    desc: dto.description,
    amount: dto.amount,
    currency: dto.currency,
  }
}

function mapTicketStatus(status: string): TicketStatus {
  const normalized = status.toLowerCase()

  if (normalized.includes('close') || normalized.includes('done') || normalized.includes('resolved')) {
    return 'closed'
  }

  if (normalized.includes('progress') || normalized.includes('process') || normalized.includes('work')) {
    return 'in_progress'
  }

  return 'open'
}

function mapTicket(dto: OpenTicketDTO): Ticket {
  const rawDate = dto.createdAt ?? ''
  const createdAt = rawDate.includes('T') ? rawDate.split('T')[0] : rawDate

  return {
    id: String(dto.id),
    title: dto.subject ?? 'Без темы',
    createdAt,
    status: mapTicketStatus(dto.status ?? 'open'),
    category: 'Поддержка',
  }
}

function success<T>(data: T, httpStatus: number): ProfileClientResult<T> {
  return {
    data,
    httpStatus,
    status: 'ok',
    ok: true,
    error: null,
  }
}

function failureFromStatus<T>(
  httpStatus: number,
  fallback: T,
  error: ApiErrorResponse | null = null,
): ProfileClientResult<T> {
  if (httpStatus === 401) {
    return { data: fallback, httpStatus, status: 'unauthorized', ok: false, error }
  }

  if (httpStatus === 404) {
    return { data: fallback, httpStatus, status: 'not_found', ok: false, error }
  }

  if (httpStatus >= 500) {
    return { data: fallback, httpStatus, status: 'server_error', ok: false, error }
  }

  if (httpStatus > 0) {
    return { data: fallback, httpStatus, status: 'client_error', ok: false, error }
  }

  return { data: fallback, httpStatus: 0, status: 'network_error', ok: false, error }
}

function failureFromError<T>(error: unknown, fallback: T): ProfileClientResult<T> {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const httpStatus = error.response?.status ?? 0
    return failureFromStatus(httpStatus, fallback, error.response?.data ?? null)
  }

  return failureFromStatus(0, fallback, null)
}

async function runRequest<TResponse, TMapped>(
  request: () => Promise<AxiosResponse<TResponse>>,
  map: (response: AxiosResponse<TResponse>) => TMapped,
  fallback: TMapped,
): Promise<ProfileClientResult<TMapped>> {
  try {
    const response = await request()
    return success(map(response), response.status)
  } catch (error) {
    return failureFromError(error, fallback)
  }
}

export const profileClient = {
  async getProfile(_userId?: string): Promise<ProfileClientResult<Profile | null>> {
    return runRequest(
      () => http.get<ProfileResponseDTO>('/profile'),
      (response) => mapProfileFromBalance(response.data.balance),
      null,
    )
  },

  async createProfile(payload: ProfileCrudPayload): Promise<ProfileClientResult<Profile | null>> {
    return runRequest(
      () => http.post<ProfileResponseDTO>('/profile', payload),
      (response) => mapProfileFromBalance(response.data.balance),
      null,
    )
  },

  async updateProfile(payload: ProfileCrudPayload): Promise<ProfileClientResult<Profile | null>> {
    return runRequest(
      () => http.patch<ProfileResponseDTO>('/profile', payload),
      (response) => mapProfileFromBalance(response.data.balance),
      null,
    )
  },

  async deleteProfile(): Promise<ProfileClientResult<boolean>> {
    return runRequest(
      () => http.delete('/profile'),
      () => true,
      false,
    )
  },

  async getServices(): Promise<ProfileClientResult<Service[]>> {
    return runRequest(
      () => http.get<ServiceEnabledDTO[]>('/services/enabled'),
      (response) => response.data.map(mapService),
      [],
    )
  },

  async getConnectedServicesCatalog(): Promise<ProfileClientResult<ServiceCatalogItem[]>> {
    return runRequest(
      () => http.get<ServiceEnabledDTO[]>('/services/enabled'),
      (response) => response.data.map((service) => mapServiceCatalogItem(service, true)),
      [],
    )
  },

  async getAvailableServices(): Promise<ProfileClientResult<ServiceCatalogItem[]>> {
    return runRequest(
      () => http.get<ServiceAvailableDTO[]>('/services/available'),
      (response) => response.data.map((service) => mapServiceCatalogItem(service, false)),
      [],
    )
  },

  async getServiceCategories(): Promise<ProfileClientResult<ServiceCategory[]>> {
    return runRequest(
      () => http.get<ServicesCategoryDTO[]>('/services/categories'),
      (response) => response.data
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map(mapServiceCategory),
      [],
    )
  },

  async toggleService(id: string, enabled: boolean): Promise<ProfileClientResult<boolean>> {
    const action = enabled ? 'enable' : 'disable'

    return runRequest(
      () => http.post(`/subscriptions/services/${id}/${action}`),
      () => true,
      false,
    )
  },

  async getTariff(): Promise<ProfileClientResult<Tariff | null>> {
    return runRequest(
      () => http.get<TariffDTO | null>('/profile/tariff', {
        validateStatus: (status) => status === 200 || status === 204,
      }),
      (response) => {
        if (response.status === 204 || !response.data) {
          return null
        }
        return mapTariff(response.data)
      },
      null,
    )
  },

  async getAvailableTariffs(): Promise<ProfileClientResult<TariffPlan[]>> {
    return runRequest(
      () => http.get<TariffPlanDTO[]>('/profile/tariff/available'),
      (response) => response.data.map(mapTariffPlan),
      [],
    )
  },

  async changeTariff(tariffId: string): Promise<ProfileClientResult<boolean>> {
    return runRequest(
      () => http.post('/profile/tariff-change-requests', { tariffId }),
      () => true,
      false,
    )
  },

  async getTransactions(params: TransactionQueryParams = {}): Promise<ProfileClientResult<Transaction[]>> {
    const query = {
      page: params.page ?? 0,
      size: params.size ?? 5,
      ...(params.from ? { from: params.from } : {}),
      ...(params.to ? { to: params.to } : {}),
    }

    return runRequest(
      () => http.get<PageResponseDTO<TransactionDTO>>('/profile/transactions', { params: query }),
      (response) => response.data.items.map(mapTransaction),
      [],
    )
  },

  async getTickets(): Promise<ProfileClientResult<Ticket[]>> {
    return runRequest(
      () => http.get<ProfileResponseDTO>('/profile'),
      (response) => (response.data.openTickets ?? []).map(mapTicket),
      [],
    )
  },

  async probeAccess(): Promise<ProfileClientResult<boolean>> {
    return runRequest(
      () => http.get('/profile'),
      () => true,
      false,
    )
  },
}

export type {
  Profile,
  Service,
  ServiceCatalogItem,
  ServiceCategory,
  Tariff,
  TariffPlan,
  Ticket,
  TicketStatus,
  Transaction,
}
