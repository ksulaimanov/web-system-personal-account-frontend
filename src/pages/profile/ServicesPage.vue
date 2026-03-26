<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ChevronDown, PackageOpen } from 'lucide-vue-next'
import { useDashboardStore } from '@/store/dashboardStore'

const store = useDashboardStore()
const openCategories = ref<Record<string, boolean>>({})

const hasSections = computed(() => store.serviceSections.length > 0)

function isOpen(id: string): boolean {
  return openCategories.value[id] !== false
}

function toggleCategory(id: string): void {
  openCategories.value[id] = !isOpen(id)
}

function formatPrice(price: number | null, currency: string | null): string {
  if (price === null) {
    return 'Бесплатно'
  }

  const postfix = currency === 'KGS' ? 'сом/мес' : `${currency ?? 'сом'}/мес`
  return `${price} ${postfix}`
}

onMounted(() => {
  if (store.servicesCatalogState === 'idle') {
    store.loadServicesCatalog()
  }
})

watch(
  () => store.serviceSections,
  (sections) => {
    const next: Record<string, boolean> = {}
    for (const section of sections) {
      next[section.id] = openCategories.value[section.id] ?? true
    }
    openCategories.value = next
  },
  { immediate: true },
)
</script>

<template>
  <section class="services-page">
    <header class="services-head">
      <h2 class="services-title">Управление услугами</h2>
      <p class="services-subtitle">Подключайте и отключайте дополнительные услуги</p>
    </header>

    <div v-if="!hasSections" class="block-msg">
      <PackageOpen :size="28" />
      <span>Каталог услуг пуст</span>
    </div>

    <div v-else class="catalog">
      <article v-for="section in store.serviceSections" :key="section.id" class="category">
        <button class="category-head" type="button" @click="toggleCategory(section.id)">
          <span class="category-title">{{ section.name }}</span>
          <ChevronDown :size="16" class="category-chevron" :class="{ 'category-chevron--open': isOpen(section.id) }" />
        </button>

        <div v-if="isOpen(section.id)" class="category-content">
          <p v-if="section.services.length === 0" class="empty-category">Нет услуг в категории</p>

          <div v-for="service in section.services" :key="service.id" class="service-row">
            <div class="service-main">
              <div class="service-title">{{ service.title }}</div>
              <div class="service-price">{{ formatPrice(service.price, service.currency) }}</div>
              <div v-if="service.desc" class="service-desc">{{ service.desc }}</div>
            </div>

            <div class="service-side">
              <span class="status-chip" :class="service.enabled ? 'status-chip--connected' : 'status-chip--available'">
                {{ service.enabled ? 'Подключена' : 'Доступна' }}
              </span>

              <label class="toggle">
                <input type="checkbox" :checked="service.enabled" disabled />
                <span class="slider" aria-hidden="true" />
              </label>
            </div>
          </div>
        </div>
      </article>

      <section class="summary">
        <div class="summary-title">Итого за услуги</div>
        <div class="summary-price">{{ store.activeServicesTotal }} сом / мес</div>
        <div class="summary-count">{{ store.activeServicesCount }} активных услуг</div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.services-page {
  padding: 16px;
}

.services-head {
  margin-bottom: 12px;
}

.services-title {
  margin: 0;
  font-size: 20px;
}

.services-subtitle {
  margin: 4px 0 0;
}

.catalog {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category {
  border: 1px solid #d4d4d4;
  border-radius: 8px;
}

.category-head {
  width: 100%;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  cursor: pointer;
}

.category-chevron--open {
  transform: rotate(180deg);
}

.category-content {
  border-top: 1px solid #ececec;
}

.empty-category {
  margin: 0;
  padding: 10px 12px;
}

.service-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-top: 1px solid #f2f2f2;
}

.service-main {
  min-width: 0;
}

.service-title {
  font-weight: 600;
}

.service-price {
  margin-top: 2px;
}

.service-desc {
  margin-top: 2px;
}

.service-side {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.status-chip {
  border: 1px solid #d4d4d4;
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 12px;
}

.status-chip--connected {
  border-color: #86efac;
}

.status-chip--available {
  border-color: #cbd5e1;
}

.toggle {
  display: inline-flex;
}

.toggle input {
  width: 16px;
  height: 16px;
}

.slider {
  display: none;
}

.summary {
  border: 1px solid #d4d4d4;
  border-radius: 8px;
  padding: 10px 12px;
}

.summary-title {
  font-weight: 600;
}

.summary-price {
  margin-top: 4px;
  font-size: 20px;
}

.summary-count {
  margin-top: 4px;
}

.block-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 0;
}
</style>
