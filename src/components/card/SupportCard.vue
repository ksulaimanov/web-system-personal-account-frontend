<script setup lang="ts">
import { Plus, WifiOff, TicketCheck } from "lucide-vue-next"
import { useCardStore } from "../../store/cardStore"
import type { TicketStatus } from "../../services/supportClient"
import SkeletonBlock from "./SkeletonBlock.vue"

const store = useCardStore()
const emit = defineEmits<{ (e: "create-ticket"): void }>()

const statusText = (s: TicketStatus) => {
  if (s === "open") return "Открыта"
  if (s === "in_progress") return "В обработке"
  return "Закрыта"
}

const statusClass = (s: TicketStatus) => {
  if (s === "open") return "st-open"
  if (s === "in_progress") return "st-progress"
  return "st-closed"
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-")
  return `${d}.${m}.${y}`
}
</script>

<template>
  <section class="card">
    <div class="section-head">
      <h2 class="section-title">Поддержка</h2>
      <button class="btn-primary" type="button" @click="emit('create-ticket')">
        <Plus :size="16" />
        Подать заявку
      </button>
    </div>

    <div v-if="store.ticketsState === 'loading'" class="tickets-list">
      <div v-for="n in 3" :key="n" class="ticket-row ticket-row--skeleton">
        <div style="flex:1">
          <SkeletonBlock width="200px" height="14px" style="margin-bottom:6px" />
          <SkeletonBlock width="120px" height="12px" />
        </div>
        <SkeletonBlock width="80px" height="28px" radius="999px" />
      </div>
    </div>
    <div v-else-if="store.ticketsState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>Поддержка временно недоступна</span>
    </div>

    <div v-else-if="store.tickets.length === 0" class="block-empty">
      <TicketCheck :size="28" />
      <span>Активных заявок нет</span>
    </div>

    <div v-else class="tickets-list">
      <div
        v-for="ticket in store.tickets"
        :key="ticket.id"
        class="ticket-row"
      >
        <div class="ticket-info">
          <div class="ticket-title">{{ ticket.title }}</div>
          <div class="ticket-date">Создана: {{ formatDate(ticket.createdAt) }}</div>
        </div>
        <span class="status" :class="statusClass(ticket.status)">
          {{ statusText(ticket.status) }}
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>

</style>
