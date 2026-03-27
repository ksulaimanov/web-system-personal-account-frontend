export interface ServiceEnabledDTO {
  id: number
  name: string
  description: string | null
  cost: number
  categoryId: number
}

export interface ServiceAvailableDTO {
  id: number
  name: string
  description: string | null
  cost: number
  categoryId: number
}

export interface ServiceCategoryDTO {
  id: number
  name: string
  displayOrder: number
}

export interface ServiceOperationDTO {
  id: number
  serviceId: number
  userId: number
  isEnabled: boolean
  createDateTime: string
}

