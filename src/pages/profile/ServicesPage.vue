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
  margin-top: 22px;
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.06);
  padding: 22px;
}

.services-head {
  margin-bottom: 16px;
}

.services-title {
  margin: 0 0 4px;
  font-size: 30px;
  line-height: 1.1;
  font-weight: 700;
  color: #0f172a;
}

.services-subtitle {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.catalog {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category {
  border: 1px solid #eef2f7;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
}

.category-head {
  width: 100%;
  border: none;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  cursor: pointer;
}

.category-title {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.category-chevron {
  color: #64748b;
  transition: transform 0.2s;
}

.category-chevron--open {
  transform: rotate(180deg);
}

.category-content {
  border-top: 1px solid #f1f5f9;
}

.empty-category {
  margin: 0;
  padding: 12px 16px;
  color: #94a3b8;
  font-size: 13px;
}

.service-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border-top: 1px solid #f8fafc;
}

.service-main {
  min-width: 0;
}

.service-title {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.service-price {
  margin-top: 2px;
  font-size: 12px;
  color: #334155;
}

.service-desc {
  margin-top: 2px;
  font-size: 12px;
  color: #94a3b8;
}

.service-side {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.status-chip {
  font-size: 11px;
  font-weight: 700;
  border-radius: 999px;
  padding: 4px 8px;
}

.status-chip--connected {
  background: #dcfce7;
  color: #166534;
}

.status-chip--available {
  background: #e2e8f0;
  color: #334155;
}

.toggle {
  position: relative;
  width: 46px;
  height: 26px;
  display: inline-block;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  inset: 0;
  background: #d1d9e6;
  border-radius: 999px;
  transition: background 0.2s;
}

.slider::after {
  content: '';
  position: absolute;
  left: 3px;
  top: 3px;
  width: 20px;
  height: 20px;
  background: #fff;
  border-radius: 999px;
  box-shadow: 0 2px 6px rgba(16, 24, 40, 0.14);
  transition: transform 0.2s;
}

.toggle input:checked + .slider {
  background: #22c55e;
}

.toggle input:checked + .slider::after {
  transform: translateX(20px);
}

.summary {
  margin-top: 8px;
  border-radius: 12px;
  border: 1px solid #dbeafe;
  background: #eff6ff;
  padding: 14px 16px;
}

.summary-title {
  font-size: 13px;
  color: #64748b;
}

.summary-price {
  margin-top: 4px;
  font-size: 28px;
  line-height: 1.1;
  font-weight: 700;
  color: #1d4ed8;
}

.summary-count {
  margin-top: 4px;
  font-size: 13px;
  color: #2563eb;
}

.block-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 0;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
}

@media (max-width: 640px) {
  .services-page {
    padding: 16px;
  }

  .services-title {
    font-size: 24px;
  }

  .service-row {
    align-items: flex-start;
  }

  .service-side {
    flex-direction: column;
    align-items: flex-end;
  }

  .summary-price {
    font-size: 24px;
  }
}
</style>
