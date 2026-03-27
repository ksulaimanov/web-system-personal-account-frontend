import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { servicesClient } from '@/services/servicesClient'
import type { Service, ServiceCategory } from '@/types/domain/services'

export type LoadState = 'idle' | 'loading' | 'success' | 'error'

export interface CatalogCategoryGroup {
  category: ServiceCategory
  enabled: Service[]
  available: Service[]
}

export const useServicesStore = defineStore('services', () => {

  const catalogState = ref<LoadState>('idle')
  const categories = ref<ServiceCategory[]>([])
  const enabledServices = ref<Service[]>([])
  const availableServices = ref<Service[]>([])

  const catalog = computed<CatalogCategoryGroup[]>(() => {
    return categories.value.map((category) => ({
      category,
      enabled: enabledServices.value.filter(s => s.categoryId === Number(category.id)),
      available: availableServices.value.filter(s => s.categoryId === Number(category.id)),
    }))
  })

  const pendingServiceIds = ref<Set<string>>(new Set())

  function isServicePending(id: string): boolean {
    return pendingServiceIds.value.has(id)
  }

  async function loadCatalog() {
    catalogState.value = 'loading'

    const [catResult, enResult, avResult] = await Promise.all([
      servicesClient.getServiceCategories(),
      servicesClient.getEnabledServices(),
      servicesClient.getAvailableServices(),
    ])

    categories.value = catResult.data
    enabledServices.value = enResult.data
    availableServices.value = avResult.data

    const allOk = catResult.ok && enResult.ok && avResult.ok

    catalogState.value = allOk ? 'success' : 'error'
  }

  async function refetchServices() {
    const [enResult, avResult] = await Promise.all([
      servicesClient.getEnabledServices(),
      servicesClient.getAvailableServices(),
    ])

    if (enResult.ok) enabledServices.value = enResult.data
    if (avResult.ok) availableServices.value = avResult.data
  }

  async function toggleService(service: Service) {
    if (pendingServiceIds.value.has(service.id)) return

    const next = new Set(pendingServiceIds.value)
    next.add(service.id)
    pendingServiceIds.value = next

    try {
      const result = service.enabled
        ? await servicesClient.disableService(service.id)
        : await servicesClient.enableService(service.id)

      if (result.ok) {
        await refetchServices()
      }
    } finally {
      const after = new Set(pendingServiceIds.value)
      after.delete(service.id)
      pendingServiceIds.value = after
    }
  }

  function initCatalog() {
    if (catalogState.value === 'idle' || catalogState.value === 'error') {
      loadCatalog()
    }
  }

  return {
    catalogState,
    categories,
    enabledServices,
    availableServices,
    pendingServiceIds,
    catalog,
    isServicePending,
    loadCatalog,
    initCatalog,
    toggleService,
  }
})

