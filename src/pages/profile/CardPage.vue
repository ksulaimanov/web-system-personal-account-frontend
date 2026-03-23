<script setup lang="ts">
import { ref, onMounted } from "vue"
import { useCardStore } from "../../store/cardStore"
import BalanceCard from "../../components/card/BalanceCard.vue"
import TariffCard from "../../components/card/TariffCard.vue"
import ActiveTicketsCard from "../../components/card/ActiveTicketsCard.vue"
import ServicesCard from "../../components/card/ServicesCard.vue"
import SupportCard from "../../components/card/SupportCard.vue"
import TransactionsCard from "../../components/card/TransactionsCard.vue"

const store = useCardStore()
const emit = defineEmits<{ (e: "tab", tab: string): void }>()

const showTicketModal = ref(false)
const ticketTitle = ref("")
const ticketCategory = ref("Технический вопрос")
const submitting = ref(false)

function onCreateTicket() {
  ticketTitle.value = ""
  ticketCategory.value = "Технический вопрос"
  showTicketModal.value = true
}

async function submitTicket() {
  if (!ticketTitle.value.trim()) return
  submitting.value = true
  await store.createTicket(ticketTitle.value.trim(), ticketCategory.value)
  submitting.value = false
  showTicketModal.value = false
}

function onChangeTariff() {
  emit("tab", "services")
}

onMounted(() => {
  store.initCard()
})
</script>

<template>
  <main class="card">
    <section class="grid-top">
      <BalanceCard />
      <TariffCard @change-tariff="onChangeTariff" />
      <ActiveTicketsCard @go-to-support="emit('tab', 'tickets')" />
    </section>

    <ServicesCard @go-to-services="emit('tab', 'services')" />

    <SupportCard
      @create-ticket="onCreateTicket"
      @go-to-support="emit('tab', 'tickets')"
    />

    <TransactionsCard @go-to-details="emit('tab', 'details')" />

    <Teleport to="body">
    </Teleport>
  </main>
</template>

<style scoped>
.card {
  padding-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.grid-top {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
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
  box-shadow: 0 20px 60px rgba(15,23,42,0.18);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.modal-close {
  background: #f1f5f9;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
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

@media (max-width: 980px) {
  .grid-top { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 640px) {
  .grid-top { grid-template-columns: 1fr; }
}
</style>
