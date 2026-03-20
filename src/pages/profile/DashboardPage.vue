<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { X } from 'lucide-vue-next'
import { useDashboardStore } from '../../store/dashboardStore'
import BalanceCard from '../../components/card/BalanceCard.vue'
import TariffCard from '../../components/card/TariffCard.vue'
import ActiveTicketsCard from '../../components/card/ActiveTicketsCard.vue'
import ServicesCard from '../../components/card/ServicesCard.vue'
import SupportCard from '../../components/card/SupportCard.vue'
import TransactionsCard from '../../components/card/TransactionsCard.vue'

const store = useDashboardStore()
const emit  = defineEmits<{ (e: 'tab', tab: string): void }>()

const showModal = ref(false)
const ticketTitle = ref('')
const ticketCategory = ref('Технический вопрос')
const submitting = ref(false)
const submitError = ref('')

function openTicketModal() {
  ticketTitle.value = ''
  ticketCategory.value = 'Технический вопрос'
  submitError.value = ''
  showModal.value = true
}

function closeModal() {
  if (submitting.value) return
  showModal.value = false
}

async function submitTicket() {
  if (!ticketTitle.value.trim() || submitting.value) return
  submitting.value = true
  submitError.value = ''
  try {
    await store.createTicket(ticketTitle.value.trim(), ticketCategory.value)
    showModal.value = false
  } catch {
    submitError.value = 'Не удалось создать заявку. Попробуйте ещё раз.'
  } finally {
    submitting.value = false
  }
}

function onChangeTariff() {
  emit('tab', 'services')
}

onMounted(() => {
  store.initDashboard()
})
</script>

<template>
  <main class="dashboard">

    <section class="grid-top">
      <BalanceCard />
      <TariffCard       @change-tariff="onChangeTariff" />
      <ActiveTicketsCard @go-to-support="emit('tab', 'tickets')" />
    </section>

    <ServicesCard @go-to-services="emit('tab', 'services')" />

    <SupportCard
      @create-ticket="openTicketModal"
      @go-to-support="emit('tab', 'tickets')"
    />

    <TransactionsCard @go-to-details="emit('tab', 'details')" />

    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showModal"
          class="overlay"
          @click.self="closeModal"
        >
          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">

            <div class="modal-head">
              <h3 id="modal-title" class="modal-title">Новая заявка</h3>
              <button class="modal-close" type="button" @click="closeModal" aria-label="Закрыть">
                <X :size="18" />
              </button>
            </div>

            <label class="field-label" for="ticket-title">Тема обращения</label>
            <input
              id="ticket-title"
              v-model="ticketTitle"
              class="field-input"
              placeholder="Кратко опишите проблему..."
              maxlength="120"
            />

            <label class="field-label" for="ticket-category" style="margin-top:14px">Категория</label>
            <select id="ticket-category" v-model="ticketCategory" class="field-input">
              <option>Технический вопрос</option>
              <option>Тарифы и услуги</option>
              <option>Оплата</option>
              <option>Другое</option>
            </select>

            <div v-if="submitError" class="error-msg">{{ submitError }}</div>

            <button
              class="btn-submit"
              type="button"
              :disabled="!ticketTitle.trim() || submitting"
              @click="submitTicket"
            >
              {{ submitting ? 'Отправляем...' : 'Отправить заявку' }}
            </button>

          </div>
        </div>
      </Transition>
    </Teleport>

  </main>
</template>

<style scoped>
.dashboard {
  padding: 22px 0 40px;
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
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.modal {
  background: #fff;
  border-radius: 20px;
  padding: 28px;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.18);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}
.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
}
.modal-close {
  background: #f1f5f9;
  border: none;
  width: 34px; height: 34px;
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
.field-input:focus { border-color: #2563eb; background: #fff; }

.error-msg {
  margin-top: 12px;
  font-size: 13px;
  color: #ef4444;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 8px 12px;
}

.btn-submit {
  margin-top: 22px;
  width: 100%;
  height: 48px;
  border-radius: 14px;
  border: none;
  background: #2563eb;
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;
}
.btn-submit:hover:not(:disabled) { background: #1d4ed8; }
.btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

.modal-enter-active,
.modal-leave-active { transition: opacity 0.2s; }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-active .modal,
.modal-leave-active .modal { transition: transform 0.2s; }
.modal-enter-from .modal  { transform: scale(0.96) translateY(8px); }
.modal-leave-to .modal    { transform: scale(0.96) translateY(8px); }

@media (max-width: 980px) {
  .grid-top { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 640px) {
  .grid-top { grid-template-columns: 1fr; }
}
</style>
