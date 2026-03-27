export interface ServiceEnabledDTO {
  id: number
  title: string
  subTitle: string | null
  cost: number
  categoryId: number
}

export interface ServiceAvailableDTO {
  id: number
  title: string
  subTitle: string | null
  cost: number
  categoryId: number
}

export interface ServiceCategoryDTO {
  id: number
  title: string
  displayOrder: number
}

export interface ServiceOperationDTO {
  id: number
  serviceId: number
  userId: number
  isEnabled: boolean
  createDateTime: string
}