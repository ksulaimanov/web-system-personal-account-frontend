import axios, { type AxiosResponse } from 'axios'
import http from '@/services/http'

import type {
  ApiErrorResponse,
  BalanceDTO,
  OpenTicketDTO,
  ProfileResponseDTO,
  TariffDTO,
  TariffPlanDTO,
  TransactionDTO,
  TransactionPageResponseDTO,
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

export interface TransactionFilterBody {
  startDate: string
  endDate: string
}

export interface TransactionQueryParams {
  page?: number
  size?: number
  startDate?: string
  endDate?: string
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU')

function formatDate(value: string): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return dateFormatter.format(parsed)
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
    return failureFromStatus(
      error.response?.status ?? 0,
      fallback,
      error.response?.data ?? null,
    )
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

function mapProfileFromBalance(balance?: BalanceDTO | null): Profile | null {
  if (!balance) return null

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
    categoryId:
      dto.categoryId !== null && dto.categoryId !== undefined
        ? String(dto.categoryId)
        : null,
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

function resolveTransactionType(status: string | undefined, amount: number): 'CREDIT' | 'DEBIT' {
  const normalized = (status ?? '').trim().toUpperCase()

  if (normalized.includes('CREDIT')) return 'CREDIT'
  if (normalized.includes('DEBIT')) return 'DEBIT'

  return amount >= 0 ? 'CREDIT' : 'DEBIT'
}

function mapTransaction(dto: TransactionDTO): {
  id: string;
  date: string;
  desc: string;
  type: "CREDIT" | "DEBIT";
  amount: number;
  currency: "KGS" | string;
  status: string
} {
  const status = (dto.status ?? 'UNKNOWN').trim().toUpperCase()
  const type = resolveTransactionType(status, dto.amount)

  return {
    id: dto.id,
    date: formatDate(dto.date),
    desc: dto.description,
    type,
    amount: dto.amount,
    currency: dto.currency || 'KGS',
    status,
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

export const profileClient = {
  async getProfile(): Promise<ProfileClientResult<Profile | null>> {
    return runRequest(
      () => http.get<ProfileResponseDTO>('/profile'),
      (r) => mapProfileFromBalance(r.data.balance),
      null,
    )
  },

  async getProfileFull(): Promise<ProfileClientResult<{ profile: Profile | null; tickets: Ticket[] }>> {
    return runRequest(
      () => http.get<ProfileResponseDTO>('/profile'),
      (r) => ({
        profile: mapProfileFromBalance(r.data.balance),
        tickets: (r.data.openTickets ?? []).map(mapTicket),
      }),
      { profile: null, tickets: [] },
    )
  },

  async getServices() {
    return runRequest(
      () => http.get<ServiceEnabledDTO[]>('/services/enabled'),
      (r) => r.data.map(mapService),
      [],
    )
  },

  async getConnectedServicesCatalog() {
    return runRequest(
      () => http.get<ServiceEnabledDTO[]>('/services/enabled'),
      (r) => r.data.map((s) => mapServiceCatalogItem(s, true)),
      [],
    )
  },

  async getAvailableServices() {
    return runRequest(
      () => http.get<ServiceAvailableDTO[]>('/services/available'),
      (r) => r.data.map((s) => mapServiceCatalogItem(s, false)),
      [],
    )
  },

  async getServiceCategories() {
    return runRequest(
      () => http.get<ServicesCategoryDTO[]>('/services/categories'),
      (r) =>
        r.data
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map(mapServiceCategory),
      [],
    )
  },

  async toggleService(id: string, enabled: boolean) {
    return runRequest(
      () =>
        http.post(
          `/subscriptions/services/${id}/${enabled ? 'enable' : 'disable'}`,
        ),
      () => true,
      false,
    )
  },

  async getTariff() {
    return runRequest(
      () =>
        http.get<TariffDTO | null>('/profile/tariff', {
          validateStatus: (s) => s === 200 || s === 204,
        }),
      (r) => (r.status === 204 || !r.data ? null : mapTariff(r.data)),
      null,
    )
  },

  async getAvailableTariffs() {
    return runRequest(
      () => http.get<TariffPlanDTO[]>('/profile/tariff/available'),
      (r) => r.data.map(mapTariffPlan),
      [],
    )
  },

  async changeTariff(tariffId: string) {
    return runRequest(
      () => http.post('/profile/tariff-change-requests', { tariffId }),
      () => true,
      false,
    )
  },

  async getTransactions(params: TransactionQueryParams = {}) {
    const body: TransactionFilterBody = {
      startDate: params.startDate ?? '',
      endDate: params.endDate ?? '',
    }

    return runRequest(
      () =>
        http.post<TransactionPageResponseDTO>(
          '/transactions',
          body,
          {
            params: {
              page: params.page ?? 0,
              size: params.size ?? 5,
            },
          },
        ),
      (r) => ({
        items: r.data.items.map(mapTransaction),
        summary: r.data.summary || { expenses: 0, topups: 0, total: 0 },
      }),
      { items: [], summary: { expenses: 0, topups: 0, total: 0 } },
    )
  },

  async getTickets() {
    return runRequest(
      () => http.get<ProfileResponseDTO>('/profile'),
      (r) => (r.data.openTickets ?? []).map(mapTicket),
      [],
    )
  },

  async probeAccess() {
    return runRequest(() => http.get('/profile'), () => true, false)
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
