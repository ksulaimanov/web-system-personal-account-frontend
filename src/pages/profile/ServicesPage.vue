<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { ChevronDown, WifiOff, PackageOpen } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useServicesStore } from '@/store/servicesStore'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'

const { t } = useI18n()
const store = useServicesStore()

const openedCategories = ref<Set<string>>(new Set())

onMounted(() => {
  store.loadCatalog()
})

function isCategoryOpen(id: string): boolean {
  return openedCategories.value.has(id)
}

function toggleCategory(id: string) {
  const next = new Set(openedCategories.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  openedCategories.value = next
}

function openFirstCategory() {
  const first = store.catalog[0]
  if (first && !openedCategories.value.size) {
    openedCategories.value = new Set([first.category.id])
  }
}

function serviceKey(str: string): string {
  return str
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-zа-яё0-9_]/gi, '')
}

const totalEnabledCost = computed(() =>
    store.enabledServices.reduce((sum, s) => sum + s.cost, 0),
)

const totalEnabledCount = computed(() => store.enabledServices.length)

function formatCost(cost: number): string {
  return Number.isInteger(cost) ? String(cost) : cost.toFixed(2)
}

watch(() => store.catalogState, (state) => {
  if (state === 'success') {
    openFirstCategory()
  }
}, { immediate: true })
</script>

<template>
  <main class="services-page">

    <div v-if="store.catalogState === 'idle' || store.catalogState === 'loading'" class="skeleton-list">
      <div v-for="n in 3" :key="n" class="card skeleton-card">
        <SkeletonBlock width="180px" height="20px" style="margin-bottom: 16px" />
        <div v-for="m in 2" :key="m" class="skeleton-row">
          <div>
            <SkeletonBlock width="160px" height="14px" style="margin-bottom: 6px" />
            <SkeletonBlock width="80px" height="12px" />
          </div>
          <SkeletonBlock width="46px" height="26px" radius="999px" />
        </div>
      </div>
    </div>

    <div v-else-if="store.catalogState === 'error'" class="block-msg block-msg--error">
      <WifiOff :size="28" class="err-icon" />
      <span>{{ t('services.states.errorPage') }}</span>
      <button class="retry-btn" type="button" @click="store.loadCatalog()">
        {{ t('services.states.retryBtn') }}
      </button>
    </div>

    <div v-else-if="store.catalog.length === 0" class="block-msg">
      <PackageOpen :size="36" />
      <span>{{ t('services.states.emptyCategories') }}</span>
    </div>

    <template v-else>
      <div class="catalog">

        <div class="page-header">
          <h1 class="page-title">{{ t('services.page.title') }}</h1>
          <p class="page-subtitle">{{ t('services.page.subtitle') }}</p>
        </div>

        <section
            v-for="group in store.catalog"
            :key="group.category.id"
            class="card category-card"
        >
          <button
              class="category-header"
              type="button"
              :aria-expanded="isCategoryOpen(group.category.id)"
              @click="toggleCategory(group.category.id)"
          >
            <span class="category-title">{{ t(`catalog.${serviceKey(group.category.title)}`, group.category.title) }}</span>
            <ChevronDown
                :size="18"
                class="chevron"
                :class="{ 'chevron--open': isCategoryOpen(group.category.id) }"
            />
          </button>

          <div v-if="isCategoryOpen(group.category.id)" class="category-body">
            <div
                v-if="group.enabled.length === 0 && group.available.length === 0"
                class="block-msg block-msg--inline"
            >
              <PackageOpen :size="22" />
              <span>{{ t('services.states.emptyCategoryItems') }}</span>
            </div>

            <template v-else>
              <div
                  v-for="svc in [...group.enabled, ...group.available]"
                  :key="svc.id"
                  class="service-row"
                  :class="{ 'service-row--pending': store.isServicePending(svc.id) }"
              >
                <div class="service-info">
                  <div class="service-name">{{ t(`catalog.${serviceKey(svc.title)}`, svc.title) }}</div>
                  <div v-if="svc.subTitle" class="service-desc">{{ t(`catalog.${serviceKey(svc.subTitle)}`, svc.subTitle) }}</div>
                  <div class="service-price">{{ formatCost(svc.cost) }} {{ t('services.page.currency') }}</div>
                </div>
                <label class="toggle" :class="{ 'toggle--pending': store.isServicePending(svc.id) }">
                  <input
                      type="checkbox"
                      :checked="store.getEffectiveEnabled(svc)"
                      :disabled="store.isServicePending(svc.id)"
                      @change="store.toggleService(svc)"
                  />
                  <span class="slider" aria-hidden="true" />
                </label>
              </div>
            </template>
          </div>
        </section>
      </div>

      <section class="card summary-card">
        <div class="summary-row">
          <span class="summary-label">{{ t('services.summary.activeCount') }}</span>
          <span class="summary-value">{{ totalEnabledCount }}</span>
        </div>
        <div class="summary-row summary-row--total">
          <span class="summary-label">{{ t('services.summary.totalCost') }}</span>
          <span class="summary-value summary-value--accent">{{ formatCost(totalEnabledCost) }} {{ t('services.summary.currency') }}</span>
        </div>
      </section>
    </template>

  </main>
</template>

<style scoped>
.services-page {
  padding: 30px 0 40px;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.catalog {
  padding: 24px;
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 18px;
}

.page-header {
  margin-bottom: 30px;
}
.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 4px;
}
.page-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.card {
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.06);
}

.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.skeleton-card {
  padding: 22px 24px;
}
.skeleton-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
}

.category-card {
  overflow: hidden;
  margin-bottom: 20px;
  border: 1px solid #e6eaf2;
  border-radius: 18px;
}

.category-header {
  background: #fbf9fa;
  width: 100%;
  display: flex;
  align-items: center;
  padding: 20px;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;
}

.category-header:hover {
  background: #f8fafc;
}

.category-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  flex: 1;
}
.category-badge {
  font-size: 16px;
  font-weight: 600;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 999px;
  padding: 2px 10px;
  flex-shrink: 0;
}
.chevron {
  color: #94a3b8;
  transition: transform 0.2s;
  flex-shrink: 0;
}
.chevron--open {
  transform: rotate(180deg);
}

.category-body {
  padding: 0 24px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.service-row {
  background: #fbf9fa;
  border: 1px solid #eef2f7;
  border-radius: 14px;
  margin-top: 15px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  transition: border-color 0.15s;
}
.service-row:hover {
  border-color: #d6dee8;
}
.service-info {
  min-width: 0;
}
.service-name {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 2px;
}
.service-desc {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 2px;
}
.service-price {
  font-size: 16px;
  color: #0f172a;
  font-weight: 600;
}

.toggle {
  position: relative;
  width: 46px;
  height: 26px;
  display: inline-block;
  flex-shrink: 0;
  cursor: pointer;
}
.toggle input { opacity: 0; width: 0; height: 0; }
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
  left: 3px; top: 3px;
  width: 20px; height: 20px;
  background: #fff;
  border-radius: 999px;
  box-shadow: 0 2px 6px rgba(16, 24, 40, 0.14);
  transition: transform 0.2s;
}
.toggle input:checked + .slider { background: #22c55e; }
.toggle input:checked + .slider::after { transform: translateX(20px); }
.toggle input:disabled { cursor: not-allowed; }
.toggle--pending {
  opacity: 0.55;
  pointer-events: none;
}
.toggle--pending .slider::after {
  animation: pulse-dot 1s infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.service-row--pending {
  opacity: 0.75;
  pointer-events: none;
}

.summary-card {
  padding: 20px 24px;
}
.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 0;
}
.summary-row--total {
  border-top: 1px solid #eef2f7;
  margin-top: 6px;
  padding-top: 12px;
}
.summary-label {
  font-size: 14px;
  color: #64748b;
}
.summary-value {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}
.summary-value--accent {
  font-size: 18px;
  color: #2563eb;
}

.block-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 0;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
}
.block-msg--error .err-icon { color: #f97316; }
.block-msg--inline {
  padding: 24px 0 8px;
}

.retry-btn {
  margin-top: 4px;
  border: none;
  background: #2563eb;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 20px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
}
.retry-btn:hover { background: #1d4ed8; }

@media (max-width: 640px) {
  .page-title { font-size: 20px; }
  .category-header { padding: 16px; }
  .category-body { padding: 0 16px 16px; }
  .summary-card { padding: 16px; }
}

@media (max-width: 450px) {
  .service-name {
    font-size: 16px;
    margin-bottom: 10px;
  }

  .service-desc {
    display: none;
  }
}

html.dark .page-title {
  color: #f8fafc;
}

html.dark .page-subtitle {
  color: #b6c3dc;
}

html.dark .catalog {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
}

html.dark .card {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: none;
}

html.dark .category-card {
  border-color: #3a414d;
}

html.dark .category-header {
  background: #252a32;
}

html.dark .category-header:hover {
  background: rgba(240, 4, 127, 0.12);
}

html.dark .category-title {
  color: #edf3ff;
}

html.dark .category-badge {
  color: #ffd9ec;
  background: rgba(240, 4, 127, 0.26);
}

html.dark .chevron {
  color: #c4d1ea;
}

html.dark .service-row {
  background: #252a32;
  border-color: #3a414d;
}

html.dark .service-row:hover {
  border-color: #3f5480;
}

html.dark .service-name {
  color: #f8fafc;
}

html.dark .service-desc {
  color: #b6c3dc;
}

html.dark .service-price {
  color: #ffd9ec;
}

html.dark .slider {
  background: #5b6a85;
}

html.dark .toggle input:checked + .slider {
  background: #22c55e;
}

html.dark .summary-row--total {
  border-top-color: rgba(255, 255, 255, 0.12);
}

html.dark .summary-label {
  color: #b6c3dc;
}

html.dark .summary-value {
  color: #edf3ff;
}

html.dark .summary-value--accent {
  color: #ff8fc6;
}

html.dark .block-msg {
  color: #9eb0cf;
}
</style>
