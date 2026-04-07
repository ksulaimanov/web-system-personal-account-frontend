<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { X } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { billingClient, type TariffPlan } from '@/services/billingClient'
import { useDashboardStore } from '@/store/dashboardStore'
import { useServicesStore } from '@/store/servicesStore'
import BalanceCard from '@/components/card/BalanceCard.vue'
import TariffCard from '@/components/card/TariffCard.vue'
import ActiveTicketsCard from '@/components/card/ActiveTicketsCard.vue'
import ServicesCard from '@/components/card/ServicesCard.vue'
import SupportCard from '@/components/card/SupportCard.vue'
import TransactionsCard from '@/components/card/TransactionsCard.vue'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'

const { t } = useI18n()
const store = useDashboardStore()
const servicesStore = useServicesStore()
const emit  = defineEmits<{ (e: 'tab', tab: string): void }>()

const showTariffModal = ref(false)
const availableTariffs = ref<TariffPlan[]>([])
const tariffLoading = ref(false)
const tariffSubmitId = ref<string | null>(null)
const tariffError = ref('')

function formatTariffCost(cost: number): string {
  return Number.isInteger(cost) ? String(cost) : cost.toFixed(2)
}

async function loadAvailableTariffs() {
  tariffLoading.value = true
  tariffError.value = ''
  try {
    availableTariffs.value = await billingClient.getAvailableTariffs()
  } catch {
    tariffError.value = t('dashboard.tariffModal.errorLoad')
  } finally {
    tariffLoading.value = false
  }
}

async function openTariffModal() {
  showTariffModal.value = true
  if (availableTariffs.value.length > 0) return
  await loadAvailableTariffs()
}

function closeTariffModal() {
  if (tariffSubmitId.value) return
  showTariffModal.value = false
}

async function submitTariffChange(tariffId: string) {
  if (tariffSubmitId.value) return

  tariffSubmitId.value = tariffId
  tariffError.value = ''

  try {
    await billingClient.changeTariff(tariffId)
    showTariffModal.value = false

    await Promise.all([
      store.loadTariff(),
      store.refreshBalance(),
      store.loadRecentTransactions(),
    ])
  } catch {
    tariffError.value = t('dashboard.tariffModal.errorChange')
  } finally {
    tariffSubmitId.value = null
  }
}

onMounted(() => {
  store.initDashboard()
  servicesStore.initCatalog()
})
</script>

<template>
  <main class="dashboard">

    <section class="grid-top">
      <BalanceCard />
      <TariffCard @change-tariff="openTariffModal" />
      <ActiveTicketsCard @go-to-support="emit('tab', 'tickets')" />
    </section>

    <ServicesCard @go-to-services="emit('tab', 'services')" />

    <SupportCard
        @create-ticket="emit('tab', 'tickets')"
        @go-to-support="emit('tab', 'tickets')"
    />

    <TransactionsCard @go-to-details="emit('tab', 'details')" />

    <Teleport to="body">
      <Transition name="modal">
        <div
            v-if="showTariffModal"
            class="overlay"
            @click.self="closeTariffModal"
        >
          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="tariff-modal-title">

            <div class="modal-head">
              <h3 id="tariff-modal-title" class="modal-title">{{ t('dashboard.tariffModal.title') }}</h3>
              <button class="modal-close" type="button" @click="closeTariffModal" :aria-label="t('dashboard.tariffModal.closeAriaLabel')">
                <X :size="18" />
              </button>
            </div>

            <div v-if="tariffLoading" class="modal-skeleton" aria-live="polite" :aria-label="t('dashboard.tariffModal.loading')">
              <div v-for="n in 4" :key="`tariff-skeleton-${n}`" class="modal-skeleton-item">
                <div>
                  <SkeletonBlock height="28px" width="180px" style="margin-bottom: 8px" />
                  <SkeletonBlock height="16px" width="240px" />
                </div>
                <SkeletonBlock height="28px" width="100px" />
              </div>
            </div>
            <div v-else-if="tariffError" class="error-msg">{{ tariffError }}</div>
            <div v-else-if="availableTariffs.length === 0" class="modal-placeholder">{{ t('dashboard.tariffModal.empty') }}</div>

            <div v-else class="tariff-list">
              <button
                  v-for="plan in availableTariffs"
                  :key="plan.id"
                  class="tariff-option"
                  type="button"
                  :disabled="tariffSubmitId !== null"
                  @click="submitTariffChange(plan.id)"
              >
                <div class="tariff-option-main">
                  <div class="tariff-option-name">{{ plan.name }}</div>
                  <div class="tariff-option-desc">{{ plan.description || t('dashboard.tariffModal.noDescription') }}</div>
                </div>
                <div class="tariff-option-side">
                  <span class="tariff-option-cost">{{ formatTariffCost(plan.cost) }} {{ t('dashboard.tariffModal.currency') }}</span>
                  <span v-if="tariffSubmitId === plan.id" class="tariff-option-progress">{{ t('dashboard.tariffModal.submitting') }}</span>
                </div>
              </button>
            </div>

          </div>
        </div>
      </Transition>
    </Teleport>

  </main>
</template>

<style scoped>
.dashboard {
  padding: 30px 0 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.grid-top {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
  will-change: opacity;
}

.modal {
  background: #fff;
  border-radius: 20px;
  padding: 28px;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.18);
  will-change: transform;
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}
.modal-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
}
.modal-close {
  background: #f1f5f9;
  border: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  transition: background 0.15s;
}
.modal-close:hover { background: #e2e8f0; }

.field-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 6px;
}
.field-input {
  width: 100%;
  height: 44px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 14px;
  font-size: 14px;
  outline: none;
  color: #0f172a;
  background: #f8fafc;
  box-sizing: border-box;
  transition: border-color 0.15s;
  appearance: auto;
}

.error-msg {
  margin-top: 12px;
  font-size: 13px;
  color: #ef4444;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 8px 12px;
}

.modal-placeholder {
  color: #64748b;
  text-align: center;
  padding: 24px 0;
  font-size: 14px;
}

.modal-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-skeleton-item {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.tariff-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tariff-option {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  padding: 16px 18px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.tariff-option:hover:not(:disabled) {
  border-color: #93c5fd;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.1);
}
.tariff-option:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.tariff-option-main {
  min-width: 0;
}
.tariff-option-name {
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 4px;
}
.tariff-option-desc {
  font-size: 14px;
  color: #64748b;
}

.tariff-option-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex-shrink: 0;
}
.tariff-option-cost {
  font-size: 20px;
  color: #2563eb;
  font-weight: 700;
}
.tariff-option-progress {
  font-size: 12px;
  color: #64748b;
}

.modal-enter-active .modal,
.modal-leave-active .modal { transition: transform 0.2s; }
.modal-enter-from .modal  { transform: scale(0.96) translateY(8px); }
.modal-leave-to .modal    { transform: scale(0.96) translateY(8px); }

html.dark .overlay {
  background: rgba(0, 0, 0, 0.72);
}

html.dark .modal {
  background: #252a32;
  border: 1px solid #3a414d;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
}

html.dark .modal-title {
  color: #edf3ff;
}

html.dark .modal-close {
  background: #333a44;
  color: #c8d3e5;
}

html.dark .modal-close:hover {
  background: #3d4551;
}

html.dark .error-msg {
  color: #fecaca;
  background: rgba(127, 29, 29, 0.22);
  border-color: rgba(248, 113, 113, 0.42);
}

html.dark .modal-placeholder {
  color: #b9c5d9;
}

html.dark .modal-skeleton-item {
  background: #2a3038;
  border-color: #3a414d;
}

html.dark .tariff-option {
  background: #2a3038;
  border-color: #3a414d;
}

html.dark .tariff-option:hover:not(:disabled) {
  border-color: #f0047f;
  box-shadow: 0 4px 18px rgba(240, 4, 127, 0.2);
}

html.dark .tariff-option-name {
  color: #edf3ff;
}

html.dark .tariff-option-desc {
  color: #b6c3dc;
}

html.dark .tariff-option-cost {
  color: #ff66b5;
}

html.dark .tariff-option-progress {
  color: #c5d2e6;
}

@media (max-width: 980px) {
  .grid-top { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 640px) {
  .grid-top { grid-template-columns: 1fr; }
  .modal {
    padding: 20px;
    max-width: 100%;
  }
  .modal-title {
    font-size: 20px;
  }
  .tariff-option-name,
  .tariff-option-cost {
    font-size: 18px;
  }
}
</style>
