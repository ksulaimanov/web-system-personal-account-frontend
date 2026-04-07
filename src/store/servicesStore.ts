import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { servicesClient } from '@/services/servicesClient'
import type { Service, ServiceCategory } from '@/types/domain/services'
import { useDashboardStore } from '@/store/dashboardStore'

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
    const enabledIds = new Set(enabledServices.value.map(s => s.id))
    return categories.value.map((category) => ({
      category,
      enabled: enabledServices.value.filter(s => s.categoryId === Number(category.id)),
      available: availableServices.value.filter(
        s => s.categoryId === Number(category.id) && !enabledIds.has(s.id),
      ),
    }))
  })

  const pendingServiceIds = ref<Set<string>>(new Set())
  const optimisticOverrides = ref<Map<string, boolean>>(new Map())

  function isServicePending(id: string): boolean {
    return pendingServiceIds.value.has(id)
  }

  function getEffectiveEnabled(service: Service): boolean {
    const override = optimisticOverrides.value.get(service.id)
    return override !== undefined ? override : service.enabled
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

    catalogState.value = (catResult.ok && enResult.ok && avResult.ok) ? 'success' : 'error'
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

    const nextPending = new Set(pendingServiceIds.value)
    nextPending.add(service.id)
    pendingServiceIds.value = nextPending

    const nextOverrides = new Map(optimisticOverrides.value)
    nextOverrides.set(service.id, !service.enabled)
    optimisticOverrides.value = nextOverrides

    try {
      const result = service.enabled
        ? await servicesClient.disableService(service.id)
        : await servicesClient.enableService(service.id)

      if (result.ok) {
        await refetchServices()

        const dashboardStore = useDashboardStore()
        dashboardStore.refreshBalance()
        dashboardStore.loadRecentTransactions()
      }
    } finally {
      const afterPending = new Set(pendingServiceIds.value)
      afterPending.delete(service.id)
      pendingServiceIds.value = afterPending

      const afterOverrides = new Map(optimisticOverrides.value)
      afterOverrides.delete(service.id)
      optimisticOverrides.value = afterOverrides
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
    optimisticOverrides,
    catalog,
    isServicePending,
    getEffectiveEnabled,
    loadCatalog,
    initCatalog,
    toggleService,
  }
})