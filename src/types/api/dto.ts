export interface ApiErrorResponse {
  code?: string
  message?: string
  traceId?: string
  details?: Record<string, unknown>
  fieldErrors?: ApiFieldErrorDTO[]
}

export interface ApiFieldErrorDTO {
  field: string
  message: string
  code?: string
}

export interface SetPasswordRequestDTO {
  phone: string
  password: string
}

export interface ChangePasswordRequestDTO {
  phone: string
  currentPassword: string
  newPassword: string
}

export interface ChangeEmailStartRequestDTO {
  currentPassword: string
  newEmail: string
}

export interface ChangeEmailConfirmOtpRequestDTO {
  newEmail: string
  otp: string
}

export interface SettingsSecurityActionResponseDTO {
  status?: string
  message?: string
  resendAfter?: number
  email?: string
}

export type ProfileCurrencyDTO = 'KGS' | string

export interface BalanceDTO {
  amount: number
  currency: ProfileCurrencyDTO
}

export interface TariffDTO {
  id: string
  name: string
  description: string | null
  cost: number
  nextChargeDate: string | null
}

export interface TariffPlanDTO {
  id: number
  name: string
  description: string | null
  cost: number
}

export interface ServiceDTO {
  id: string
  name: string
  title?: string | null
  description: string | null
  subTitle?: string | null
  price: number | null
  cost?: number | null
  currency: ProfileCurrencyDTO | null
  categoryId?: string | null
  categoryName?: string | null
}

export interface ServiceCategoryDTO {
  id: string
  name: string
}

export interface TransactionDTO {
  id: string
  date: string
  description: string
  amount: number
  currency: ProfileCurrencyDTO
  status: string
}

export interface TransactionSummaryDTO {
  expenses: number
  topups: number
  total: number
}

export interface TransactionPageResponseDTO extends PageResponseDTO<TransactionDTO> {
  summary: TransactionSummaryDTO
}

export interface PageResponseDTO<T> {
  items: T[]
  totalElements: number
  totalPages: number
  currentPage: number
  pageSize: number
  isLastPage: boolean
}

export interface OpenTicketDTO {
  id: string
  subject: string
  status: string
  createdAt: string
}

export interface ProfileResponseDTO {
  balance: BalanceDTO | null
  tariff: TariffDTO | null
  activeServices: ServiceDTO[] | null
  recentTransactions: TransactionDTO[] | null
  openTickets: OpenTicketDTO[] | null
  tariffChange: unknown | null
}
