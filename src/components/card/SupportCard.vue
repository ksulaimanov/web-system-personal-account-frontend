<script setup lang="ts">
import { Plus, WifiOff, TicketCheck } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { ROUTE_NAMES } from '@/app/router/routeNames'
import { useDashboardStore } from '@/store/dashboardStore'
import type { TicketStatus } from '@/types/domain/profile'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'
import { ref, computed } from 'vue'

const { t } = useI18n()
const store = useDashboardStore()
const router = useRouter()
const emit = defineEmits<{
  (e: 'create-ticket'): void
}>()
const showAllTickets = ref(false)

function badgeText(s: TicketStatus): string {
  if (s === 'open')        return t('tickets.card.status.open')
  if (s === 'in_progress') return t('tickets.card.status.inProgress')
  if (s === 'resolved')    return t('tickets.card.status.resolved')
  if (s === 'closed')    return t('tickets.card.status.closed')

  return t('tickets.card.status.open')
}

const visibleTickets = computed(() => {
  if (showAllTickets.value) {
    return store.tickets
  }
  return store.tickets.slice(0, 4)
})

function badgeClass(s: TicketStatus): string {
  if (s === 'open')        return 'badge--open'
  if (s === 'in_progress') return 'badge--progress'
  if (s === 'resolved')    return 'badge--resolved'
  if (s === 'closed')      return 'badge--closed'
  return 'badge--open'
}

function openTicket(ticketId: string) {
  router.push({
    name: ROUTE_NAMES.PROFILE,
    query: {
      tab: 'tickets',
      ticketId,
    },
  })
}

function formatDate(iso: string): string {
  const parts = iso.split('-')
  if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`
  return iso
}
</script>

<template>
  <section class="card">

    <div class="section-head">
      <h2 class="section-title">{{ t('tickets.card.title') }}</h2>
      <button class="btn-primary" type="button" @click="emit('create-ticket')">
        <Plus :size="15" />
        {{ t('tickets.card.createBtn') }}
      </button>
    </div>

    <div v-if="store.ticketsState === 'idle' || store.ticketsState === 'loading'" class="list">
      <div v-for="n in 3" :key="n" class="ticket-row">
        <div style="flex:1">
          <SkeletonBlock width="200px" height="14px" style="margin-bottom:6px" />
          <SkeletonBlock width="120px" height="12px" />
        </div>
        <SkeletonBlock width="80px" height="28px" radius="999px" />
      </div>
    </div>

    <div v-else-if="store.ticketsState === 'error'" class="block-msg block-msg--error">
      <WifiOff :size="22" class="err-icon" />
      <span>{{ t('tickets.states.error') }}</span>
    </div>

    <div v-else-if="store.tickets.length === 0" class="block-msg">
      <TicketCheck :size="28" />
      <span>{{ t('tickets.states.empty') }}</span>
    </div>

    <div v-else class="list">
      <div
          v-for="ticket in visibleTickets"
          :key="ticket.id"
          class="ticket-row"
          @click="openTicket(ticket.id)"
      >
        <div class="ticket-info">
          <div class="ticket-title">{{ ticket.title }}</div>
          <div class="ticket-date">{{ t('tickets.card.createdAt', { date: formatDate(ticket.createdAt) }) }}</div>
        </div>
        <span class="badge" :class="badgeClass(ticket.status)">
          {{ badgeText(ticket.status) }}
        </span>
      </div>
    </div>
    <div v-if="store.tickets.length > 4" class="show-more">
      <button class="show-more-btn" @click="showAllTickets = !showAllTickets">
        {{ showAllTickets
          ? 'Скрыть'
          : `Показать все (${store.tickets.length})` }}
      </button>
    </div>

  </section>
</template>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.06);
  padding: 22px 20px;
}

.show-more {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.show-more-btn {
  display: none;
  border: none;
  background: transparent;
  color: #2563eb;
  font-weight: 600;
  cursor: pointer;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--card-foreground);
  margin: 0;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  border-radius: 12px;
  border: none;
  background: #2563eb;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;
}
.btn-primary:hover { background: #1d4ed8; }

.list { display: flex; flex-direction: column; gap: 12px; }

.ticket-row {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: var(--card);
}

.ticket-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--card-foreground);
  margin-bottom: 5px;
}

.ticket-date {
  font-size: 13px;
  color: var(--muted-foreground);
}

.badge {
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  white-space: nowrap;
  border: 1px solid transparent;
  flex-shrink: 0;
}
.badge--open     { background: #fff7ed; color: #f59e0b; border-color: #fde68a; }
.badge--progress { background: #eff6ff; color: #2563eb; border-color: #bfdbfe; }
.badge--closed   { background: #f1f5f9; color: #475569; border-color: #e2e8f0; }

.ticket-row {
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}

.ticket-row:hover {
  background: #f8fafc;
  border-color: #2563eb;
}

.block-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 0;
  color: var(--muted-foreground);
  font-size: 14px;
  font-weight: 500;
}

.badge--resolved {
  background: #dcfce7;
  color: #16a34a;
  border-color: #86efac;
}

.block-msg--error .err-icon { color: #f97316; }

html.dark .ticket-row:hover {
  background: var(--card);
  border-color: var(--border);
}
</style>
