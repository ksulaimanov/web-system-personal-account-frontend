import axios, { type AxiosResponse } from 'axios'
import http from '@/services/http'
import type {
  ServiceEnabledDTO,
  ServiceAvailableDTO,
  ServiceCategoryDTO,
  ServiceOperationDTO,
} from '@/types/api/services'
import type {
  Service,
  ServiceCategory,
  ServiceOperationResult,
} from '@/types/domain/services'

export type ServicesClientStatus =
  | 'ok'
  | 'unauthorized'
  | 'conflict'
  | 'not_found'
  | 'client_error'
  | 'server_error'
  | 'network_error'

export interface ServicesClientResult<T> {
  data: T
  httpStatus: number
  status: ServicesClientStatus
  ok: boolean
}

function mapEnabledService(dto: ServiceEnabledDTO): Service {
  return {
    id: String(dto.id),
    title: dto.title,
    subTitle: dto.subTitle ?? '',
    cost: dto.cost,
    categoryId: dto.categoryId,
    enabled: true,
  }
}

function mapAvailableService(dto: ServiceAvailableDTO): Service {
  return {
    id: String(dto.id),
    title: dto.title,
    subTitle: dto.subTitle ?? '',
    cost: dto.cost,
    categoryId: dto.categoryId,
    enabled: false,
  }
}

function mapCategory(dto: ServiceCategoryDTO): ServiceCategory {
  return {
    id: String(dto.id),
    title: dto.title,
    displayOrder: dto.displayOrder,
  }
}

function mapOperationResult(dto: ServiceOperationDTO): ServiceOperationResult {
  return {
    id: dto.id,
    serviceId: dto.serviceId,
    userId: dto.userId,
    isEnabled: dto.isEnabled,
    createDateTime: dto.createDateTime,
  }
}

function success<T>(data: T, httpStatus: number): ServicesClientResult<T> {
  return { data, httpStatus, status: 'ok', ok: true }
}

function failureFromStatus<T>(httpStatus: number, fallback: T): ServicesClientResult<T> {
  if (httpStatus === 401) return { data: fallback, httpStatus, status: 'unauthorized', ok: false }
  if (httpStatus === 404) return { data: fallback, httpStatus, status: 'not_found', ok: false }
  if (httpStatus === 409) return { data: fallback, httpStatus, status: 'conflict', ok: false }
  if (httpStatus >= 500) return { data: fallback, httpStatus, status: 'server_error', ok: false }
  if (httpStatus > 0)   return { data: fallback, httpStatus, status: 'client_error', ok: false }
  return { data: fallback, httpStatus: 0, status: 'network_error', ok: false }
}

function failureFromError<T>(error: unknown, fallback: T): ServicesClientResult<T> {
  if (axios.isAxiosError(error)) {
    return failureFromStatus(error.response?.status ?? 0, fallback)
  }
  return failureFromStatus(0, fallback)
}

async function runRequest<TResponse, TMapped>(
  request: () => Promise<AxiosResponse<TResponse>>,
  map: (response: AxiosResponse<TResponse>) => TMapped,
  fallback: TMapped,
): Promise<ServicesClientResult<TMapped>> {
  try {
    const response = await request()
    return success(map(response), response.status)
  } catch (error) {
    return failureFromError(error, fallback)
  }
}

export const servicesClient = {
  async getEnabledServices(): Promise<ServicesClientResult<Service[]>> {
    return runRequest(
      () => http.get<ServiceEnabledDTO[]>('/services/enabled'),
      (r) => r.data.map(mapEnabledService),
      [],
    )
  },

  async getAvailableServices(): Promise<ServicesClientResult<Service[]>> {
    return runRequest(
      () => http.get<ServiceAvailableDTO[]>('/services/available'),
      (r) => r.data.map(mapAvailableService),
      [],
    )
  },

  async getServiceCategories(): Promise<ServicesClientResult<ServiceCategory[]>> {
    return runRequest(
      () => http.get<ServiceCategoryDTO[]>('/services/categories'),
      (r) => r.data.map(mapCategory).sort((a, b) => a.displayOrder - b.displayOrder),
      [],
    )
  },

  async enableService(serviceId: string): Promise<ServicesClientResult<ServiceOperationResult | null>> {
    return runRequest(
      () => http.post<ServiceOperationDTO>(`/subscriptions/services/${serviceId}/enable`),
      (r) => mapOperationResult(r.data),
      null,
    )
  },

  async disableService(serviceId: string): Promise<ServicesClientResult<ServiceOperationResult | null>> {
    return runRequest(
      () => http.post<ServiceOperationDTO>(`/subscriptions/services/${serviceId}/disable`),
      (r) => mapOperationResult(r.data),
      null,
    )
  },
}

export type { Service, ServiceCategory, ServiceOperationResult }