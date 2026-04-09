<script lang="ts">
export interface TicketsPageExposed {
  openList: () => void
  openTicketDetails: (ticketId: string) => void
}
</script>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { CalendarDays, Eye, Plus } from 'lucide-vue-next'
import { ROUTE_NAMES } from '@/app/router/routeNames'
import { useDashboardStore } from '@/store/dashboardStore'
import SupportTicketDetailsPage from '@/pages/support/SupportTicketDetailsPage.vue'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'
import type {
  Ticket,
  TicketStatus,
} from '@/services/supportClient'

type TicketsFlow = 'list' | 'details'
type TicketFilterStatus = 'all' | TicketStatus

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const store = useDashboardStore()
const flow = ref<TicketsFlow>('list')
const selectedTicketId = ref<string | null>(null)

const statusFilter = ref<TicketFilterStatus>('all')
const startDate = ref('')
const endDate = ref('')

const ticketsSorted = computed(() => {
  return [...store.tickets].sort((a, b) => {
    const left = ticketDateStamp(a)
    const right = ticketDateStamp(b)
    return right - left
  })
})

const filteredTickets = computed(() => {
  const from = toDateStamp(startDate.value)
  const to = toDateStamp(endDate.value)

  return ticketsSorted.value.filter((ticket) => {
    if (statusFilter.value !== 'all' && ticket.status !== statusFilter.value) {
      return false
    }

    const ticketDate = ticketDateStamp(ticket)

    if (from !== null && ticketDate < from) {
      return false
    }

    if (to !== null && ticketDate > to) {
      return false
    }

    return true
  })
})

function toDateStamp(date: string): number | null {
  if (!date) return null
  const parsed = new Date(`${date}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.getTime()
}

function parseTicketDate(raw: string): number | null {
  if (!raw) return null

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return toDateStamp(raw)
  }

  if (/^\d{2}\.\d{2}\.\d{4}$/.test(raw)) {
    const [day, month, year] = raw.split('.')
    return toDateStamp(`${year}-${month}-${day}`)
  }

  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.getTime()
}

function ticketDateStamp(ticket: Ticket): number {
  return parseTicketDate(ticket.createdAt) ?? 0
}

function formatDisplayDate(raw: string | undefined): string {
  if (!raw) return '—'

  if (/^\d{2}\.\d{2}\.\d{4}$/.test(raw)) {
    return raw
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split('-')
    return `${day}.${month}.${year}`
  }

  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) {
    return raw
  }

  return new Intl.DateTimeFormat('ru-RU').format(parsed)
}

function statusText(status: TicketStatus): string {
  if (status === 'in_progress') return t('tickets.page.statusLabel.inProgress')
  if (status === 'resolved') return t('tickets.page.statusLabel.resolved')
  if (status === 'closed') return t('tickets.page.statusLabel.closed')
  return t('tickets.page.statusLabel.open')
}

function statusClass(status: TicketStatus): string {
  if (status === 'in_progress') return 'status-badge status-badge--progress'
  if (status === 'resolved') return 'status-badge status-badge--resolved'
  if (status === 'closed') return 'status-badge status-badge--closed'
  return 'status-badge status-badge--open'
}

function getRating(ticket: Ticket): number | null {
  if (typeof ticket.rating !== 'number') return null
  if (!Number.isFinite(ticket.rating)) return null
  return Math.max(1, Math.min(5, Math.round(ticket.rating)))
}

function ticketRatingHint(ticket: Ticket): string {
  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    return t('tickets.page.ticket.ratingEmpty')
  }
  return t('tickets.page.ticket.ratingAfter')
}

function syncTicketsQuery(ticketId = ''): void {
  const currentTab = typeof route.query.tab === 'string' ? route.query.tab : ''
  const currentTicketId = typeof route.query.ticketId === 'string' ? route.query.ticketId : ''

  if (currentTab === 'tickets' && currentTicketId === ticketId) return

  const nextQuery: Record<string, string> = { tab: 'tickets' }
  if (ticketId) {
    nextQuery.ticketId = ticketId
  }

  void router.replace({
    query: nextQuery,
  })
}

function openList(): void {
  flow.value = 'list'
  selectedTicketId.value = null
  syncTicketsQuery()
}

function navigateToCreate(): void {
  void router.push({ name: ROUTE_NAMES.SUPPORT_TICKET_CREATE })
}

function openTicketDetails(ticketId: string): void {
  selectedTicketId.value = ticketId
  flow.value = 'details'
  syncTicketsQuery(ticketId)
}

onMounted(() => {
  if (store.ticketsState === 'idle' || store.ticketsState === 'error') {
    store.loadTickets()
  }
})

defineExpose<TicketsPageExposed>({
  openList,
  openTicketDetails,
})
</script>

<template>
  <section class="tickets-shell">
    <div v-if="flow === 'list'" class="tickets-view">

      <div class="tickets-head">
        <h1 class="tickets-title">{{ t('tickets.page.title') }}</h1>

        <button class="create-btn" type="button" @click="navigateToCreate">
          <Plus :size="20" />
          <span>{{ t('tickets.page.createBtn') }}</span>
        </button>
      </div>


      <div class="tickets-card">

        <div class="filters-grid">
          <label class="field-group">
            <span class="field-label">{{ t('tickets.page.filters.status') }}</span>
            <select v-model="statusFilter" class="field-control">
              <option value="all">{{ t('tickets.page.filters.allTickets') }}</option>
              <option value="open">{{ t('tickets.page.statusLabel.open') }}</option>
              <option value="in_progress">{{ t('tickets.page.statusLabel.inProgress') }}</option>
              <option value="resolved">{{ t('tickets.page.statusLabel.resolved') }}</option>
              <option value="closed">{{ t('tickets.page.statusLabel.closed') }}</option>
            </select>
          </label>

          <label class="field-group">
            <span class="field-label">{{ t('tickets.page.filters.startDate') }}</span>
            <input v-model="startDate" class="field-control" type="date" />
          </label>

          <label class="field-group">
            <span class="field-label">{{ t('tickets.page.filters.endDate') }}</span>
            <input v-model="endDate" class="field-control" type="date" />
          </label>
        </div>

        <div v-if="store.ticketsState === 'idle' || store.ticketsState === 'loading'" class="tickets-loading">
          <article v-for="n in 3" :key="n" class="ticket-item">
            <div class="ticket-main">
              <SkeletonBlock height="18px" width="220px" style="margin-bottom: 14px" />
              <SkeletonBlock height="14px" width="180px" />
            </div>
          </article>
        </div>

        <div v-else-if="store.ticketsState === 'error'" class="list-error">
          {{ t('tickets.page.loadError') }}
        </div>

        <div v-else-if="filteredTickets.length === 0" class="list-placeholder">
          {{ t('tickets.page.empty') }}
        </div>

        <div v-else class="tickets-list">
          <article
              v-for="(ticket, index) in filteredTickets"
              :key="`${ticket.id}-${index}`"
              class="ticket-item"
          >
            <div class="ticket-main">
              <h3 class="ticket-subject">{{ ticket.title }}</h3>

              <div class="ticket-meta">
                <span class="meta-line">
                  <CalendarDays :size="17" />
                  {{ t('tickets.page.ticket.createdAt') }} {{ formatDisplayDate(ticket.createdAt) }}
                </span>

                <span class="meta-line">
                  <CalendarDays :size="17" />
                  {{ t('tickets.page.ticket.updatedAt') }} {{ formatDisplayDate(ticket.updatedAt || ticket.createdAt) }}
                </span>
              </div>

              <div v-if="getRating(ticket) !== null" class="ticket-rating">
                <span
                    v-for="starIndex in 5"
                    :key="starIndex"
                    class="star"
                    :class="{ 'star--active': starIndex <= (getRating(ticket) ?? 0) }"
                >
                  <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 640 640"
                      fill="currentColor"
                      width="20"
                      height="20"
                  >
                    <path d="M341.5 45.1C337.4 37.1 329.1 32 320.1 32C311.1 32 302.8 37.1 298.7 45.1L225.1 189.3L65.2 214.7C56.3 216.1 48.9 222.4 46.1 231C43.3 239.6 45.6 249 51.9 255.4L166.3 369.9L141.1 529.8C139.7 538.7 143.4 547.7 150.7 553C158 558.3 167.6 559.1 175.7 555L320.1 481.6L464.4 555C472.4 559.1 482.1 558.3 489.4 553C496.7 547.7 500.4 538.8 499 529.8L473.7 369.9L588.1 255.4C594.5 249 596.7 239.6 593.9 231C591.1 222.4 583.8 216.1 574.8 214.7L415 189.3L341.5 45.1z"/>
                  </svg>
                </span>
              </div>

              <p v-else class="ticket-rating-empty">
                {{ ticketRatingHint(ticket) }}
              </p>
            </div>

            <div class="ticket-side">
              <span :class="statusClass(ticket.status)">
                {{ statusText(ticket.status) }}
              </span>

              <button
                  type="button"
                  class="details-btn"
                  @click="openTicketDetails(ticket.id)"
              >
                <Eye :size="17" />
                {{ t('tickets.page.ticket.details') }}
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>

    <SupportTicketDetailsPage
        v-else-if="flow === 'details' && selectedTicketId"
        :ticket-id="selectedTicketId"
        :embedded="true"
        @back="openList"
    />
  </section>
</template>

<style scoped>
.tickets-shell {
  padding: 30px 0 40px;
  max-width: 1280px;
  margin: 0 auto;
}

.tickets-view {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.tickets-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tickets-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #111827;
}

.create-btn {
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  border-radius: 12px;
  background: #2563eb;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 16px;
  cursor: pointer;
  transition: 0.2s;
}

.create-btn:hover {
  background: #1d4ed8;
}

.tickets-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  padding: 20px;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 14px;
  font-weight: 500;
  color: #3c3d3f;
}

.field-control {
  height: 40px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 0 12px;
  font-size: 16px;
  background: #fff;
}

.field-control:focus {
  border-color: #2563eb;
  outline: none;
}

.tickets-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tickets-loading {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ticket-item {
  height: 120px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  background: #fff;
}

.ticket-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.ticket-subject {
  margin: 0 0 15px;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.ticket-meta {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.meta-line {
  font-size: 13px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
}

.ticket-rating {
  margin-top: 10px;
  font-size: 24px;
  color: #d1d5db;
}

.star--active {
  color: #facc15;
}

.ticket-rating-empty {
  margin: 15px 0 0;
  font-size: 13px;
  color: #6b7280;
}

.ticket-side {
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 15px;
  flex-shrink: 0;
  min-width: 136px;
}

.ticket-item--skeleton {
  align-items: stretch;
}

.ticket-side--skeleton {
  justify-content: space-between;
}

.star {
  display: inline-flex;
  color: #d1d5db;
}

.star svg {
  display: block;
}

.star--active {
  color: #facc15;
}

.status-badge {
  font-size: 14px;
  padding: 6px 14px;
  border-radius: 999px;
  font-weight: 500;
}

.status-badge--progress {
  background: #e0edff;
  color: #2563eb;
}

.status-badge--resolved {
  background: #dcfce7;
  color: #16a34a;
}

.status-badge--closed {
  background: #f3f4f6;
  color: #6b7280;
}

.status-badge--open {
  background: #fefce8;
  color: #d08700;
}

.details-btn {
  margin-top: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: none;
  border: none;
  font-size: 13px;
  color: #2563eb;
  font-weight: 600;
  cursor: pointer;
  padding-right: 10px;
}

.details-btn:hover {
  background: #f8fafc;
  border-radius: 200px;
}

.list-placeholder,
.list-error {
  border: 1px dashed #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  font-size: 13px;
  color: #6b7280;
}

.list-error {
  color: #dc2626;
  background: #fef2f2;
}


@media (max-width: 860px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }

  .ticket-item {
    flex-direction: column;
    height: 190px;
  }

  .ticket-side {
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
  }
}

@media (max-width: 450px) {
  .ticket-item {
    height: 190px;
  }

  .ticket-side {
    align-items: flex-start;
  }

  .create-btn {
    padding: 8px 5px;
  }
}

@media (max-width: 376px) {
  .ticket-item {
    height: 210px;
  }
}

html.dark .tickets-title {
  color: #edf3ff;
}

html.dark .tickets-card {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: none;
}

html.dark .field-label {
  color: #b6c3dc;
}

html.dark .field-control {
  background: #252a32;
  border-color: #3a414d;
  color: #e6ecf7;
}

html.dark .field-control::placeholder {
  color: #8ea0c0;
}

html.dark .field-control:focus {
  border-color: #f0047f;
  box-shadow: 0 0 0 2px rgba(240, 4, 127, 0.16);
}

html.dark .field-control[type='date'] {
  color-scheme: dark;
}

html.dark .field-control[type='date']::-webkit-calendar-picker-indicator {
  filter: invert(0.92);
}

html.dark .ticket-item {
  background: #252a32;
  border-color: #3a414d;
}

html.dark .ticket-subject {
  color: #f8fafc;
}

html.dark .meta-line {
  color: #9eb0cf;
}

html.dark .ticket-rating-empty {
  color: #9eb0cf;
}

html.dark .status-badge--progress {
  background: rgba(59, 130, 246, 0.22);
  color: #93c5fd;
}

html.dark .status-badge--resolved {
  background: rgba(34, 197, 94, 0.2);
  color: #86efac;
}

html.dark .status-badge--closed {
  background: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

html.dark .status-badge--open {
  background: rgba(245, 158, 11, 0.22);
  color: #facc15;
}

html.dark .details-btn {
  color: #93c5fd;
}

html.dark .details-btn:hover {
  background: rgba(147, 197, 253, 0.14);
}

html.dark .list-placeholder,
html.dark .list-error {
  border-color: #3a414d;
  background: #252a32;
  color: #9eb0cf;
}

html.dark .list-error {
  border-color: rgba(248, 113, 113, 0.42);
  background: rgba(127, 29, 29, 0.25);
  color: #fecaca;
}
</style>