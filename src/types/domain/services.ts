export interface Service {
  id: string
  title: string
  subTitle: string
  cost: number
  categoryId: number
  enabled: boolean
}

export interface ServiceCategory {
  id: string
  title: string
  displayOrder: number
}

export interface ServiceOperationResult {
  id: number
  serviceId: number
  userId: number
  isEnabled: boolean
  createDateTime: string
}

