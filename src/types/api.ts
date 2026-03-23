export interface ApiError {
  response?: {
    status?: number
    data?: {
      code?: string
      [key: string]: unknown
    }
  }
}
