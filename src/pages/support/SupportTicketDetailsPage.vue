<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, CalendarDays, CheckCircle2, CircleAlert, Clock3, RefreshCcw } from 'lucide-vue-next'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'
import { ROUTE_NAMES } from '@/app/router/routeNames'
import { useDashboardStore } from '@/store/dashboardStore'
import { useSupportTicketsStore } from '@/store/supportTicketsStore'
import type { TicketStatus } from '@/services/supportClient'
import type { Ticket } from '@/types/domain/profile'

interface Props {
  ticketId?: string
  embedded?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  ticketId: '',
  embedded: false,
})

const emit = defineEmits<{
  (e: 'back'): void
}>()

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const dashboardStore = useDashboardStore()
const supportTicketsStore = useSupportTicketsStore()

const ratingPending = ref(false)
const ratingError = ref('')
const hoverRating = ref(0)

const resolvedTicketId = computed(() => {
  const fromProps = props.ticketId.trim()
  if (fromProps) return fromProps
  return String(route.params.id ?? '').trim()
})

const ticket = computed(() => supportTicketsStore.getTicketDetails(resolvedTicketId.value))
const pageState = computed(() => supportTicketsStore.getTicketState(resolvedTicketId.value))
const pageError = computed(() => supportTicketsStore.getTicketError(resolvedTicketId.value))
const listTicket = computed(() => {
  return dashboardStore.tickets.find((item) => item.id === resolvedTicketId.value) ?? null
})

const showLoading = computed(
    () => (pageState.value === 'idle' || pageState.value === 'loading') && ticket.value === null,
)
const showNotFound = computed(() => pageState.value === 'not_found')
const showError = computed(() => pageState.value === 'error' && ticket.value === null)

const effectiveStatus = computed<TicketStatus>(() => {
  return ticket.value?.status ?? listTicket.value?.status ?? 'open'
})

const effectiveCategory = computed(() => {
  const detailsCategory = ticket.value?.category ?? null
  const listCategory = listTicket.value?.category ?? null

  if (!isGenericCategory(detailsCategory)) return detailsCategory
  if (!isGenericCategory(listCategory)) return listCategory

  const inferred = inferCategoryByText([
    ticket.value?.title ?? '',
    ticket.value?.description ?? '',
    listTicket.value?.title ?? '',
    listTicket.value?.description ?? '',
  ].join(' '))

  if (inferred) return inferred

  return detailsCategory ?? listCategory ?? null
})

const effectiveCreatedAt = computed(() => {
  return ticket.value?.createdAt || listTicket.value?.createdAt || ''
})

const effectiveTitle = computed(() => {
  const noSubjectKey = t('tickets.details.noSubject')
  const titleFromDetails = ticket.value?.title?.trim()
  if (titleFromDetails && titleFromDetails !== 'Без темы' && titleFromDetails !== noSubjectKey) {
    return titleFromDetails
  }

  const titleFromList = listTicket.value?.title?.trim()
  if (titleFromList) {
    return titleFromList
  }

  return noSubjectKey
})

const effectiveDescription = computed(() => {
  return ticket.value?.description ?? listTicket.value?.description ?? null
})

const ticketNumber = computed(() => {
  const sorted = [...dashboardStore.tickets].sort((left, right) => {
    return ticketDateStamp(left) - ticketDateStamp(right)
  })

  const index = sorted.findIndex((item) => item.id === resolvedTicketId.value)
  return index >= 0 ? index + 1 : null
})

const pageTitle = computed(() => {
  return ticketNumber.value
      ? t('tickets.details.ticketTitle', { number: ticketNumber.value })
      : t('tickets.details.ticketTitleNoNum')
})

const hasRating = computed(() => ticket.value?.rating !== null && ticket.value?.rating !== undefined)

const canSubmitRating = computed(() => {
  return !hasRating.value && effectiveStatus.value === 'resolved'
})

function toDateStamp(raw: string): number | null {
  if (!raw) return null

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Date(`${raw}T00:00:00`).getTime()
  }

  if (/^\d{2}\.\d{2}\.\d{4}$/.test(raw)) {
    const [day, month, year] = raw.split('.')
    return new Date(`${year}-${month}-${day}T00:00:00`).getTime()
  }

  const parsed = new Date(raw).getTime()
  return Number.isNaN(parsed) ? null : parsed
}

function ticketDateStamp(ticketItem: Ticket): number {
  return toDateStamp(ticketItem.createdAt) ?? 0
}

function formatTicketDate(raw: string): string {
  if (!raw) return '—'

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw
  }

  if (/^\d{2}\.\d{2}\.\d{4}$/.test(raw)) {
    const [day, month, year] = raw.split('.')
    return `${year}-${month}-${day}`
  }

  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) {
    return '—'
  }

  const year = parsed.getFullYear()
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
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

function categoryText(category: string | null): string {
  if (!category) return t('tickets.details.category.support')
  if (category === 'SUPPORT') return t('tickets.details.category.support')
  if (category === 'TECH') return t('tickets.details.category.TECH')
  if (category === 'TARIFF') return t('tickets.details.category.TARIFF')
  if (category === 'FINANCE') return t('tickets.details.category.FINANCE')
  if (category === 'OTHER') return t('tickets.details.category.OTHER')
  if (category.toLowerCase() === 'support') return t('tickets.details.category.support')
  return category
}

function isGenericCategory(value: string | null): boolean {
  if (!value) return true
  const normalized = value.trim().toLowerCase()
  return normalized.length === 0 || normalized === 'support' || normalized === 'поддержка' || normalized === 'колдоо'
}

function inferCategoryByText(raw: string): string | null {
  const normalized = raw.toLowerCase()

  if (
      normalized.includes('тариф')
      || normalized.includes('пакет')
      || normalized.includes('безлимит')
  ) {
    return 'TARIFF'
  }

  if (
      normalized.includes('интернет')
      || normalized.includes('скорост')
      || normalized.includes('сеть')
      || normalized.includes('wifi')
      || normalized.includes('wi-fi')
  ) {
    return 'TECH'
  }

  if (
      normalized.includes('оплат')
      || normalized.includes('списан')
      || normalized.includes('баланс')
      || normalized.includes('платеж')
      || normalized.includes('деньг')
      || normalized.includes('возврат')
  ) {
    return 'FINANCE'
  }

  return null
}

function textOrDash(value: string | null): string {
  const trimmed = value?.trim()
  return trimmed && trimmed.length > 0 ? trimmed : '—'
}

function openList(): void {
  if (props.embedded) {
    emit('back')

    if (typeof route.query.ticketId === 'string') {
      void router.replace({
        name: ROUTE_NAMES.PROFILE,
        query: { tab: 'tickets' },
      })
    }

    return
  }

  void router.push({
    name: ROUTE_NAMES.PROFILE,
    query: { tab: 'tickets' },
  })
}

async function loadTicket(force = false): Promise<void> {
  ratingError.value = ''
  if (!resolvedTicketId.value) return
  await supportTicketsStore.loadTicketDetails(resolvedTicketId.value, force)
}

async function submitRating(value: number): Promise<void> {
  if (!ticket.value || !canSubmitRating.value || ratingPending.value) return

  ratingPending.value = true
  ratingError.value = ''

  try {
    await supportTicketsStore.rateTicket(resolvedTicketId.value, value)
  } catch {
    ratingError.value = t('tickets.details.ratingError')
  } finally {
    ratingPending.value = false
  }
}

onMounted(() => {
  if (dashboardStore.ticketsState === 'idle' || dashboardStore.ticketsState === 'error') {
    void dashboardStore.loadTickets()
  }

  void loadTicket()
})

watch(resolvedTicketId, () => {
  void loadTicket()
})
</script>

<template>
  <section class="ticket-details-shell">
    <header class="page-head">
      <button class="back-btn" type="button" @click="openList">
        <ArrowLeft :size="18" />
        <span>{{ t('tickets.details.back') }}</span>
      </button>
      <h1 class="page-title">{{ pageTitle }}</h1>
    </header>

    <div v-if="showLoading" class="ticket-card">
      <div class="skeleton-column">
        <SkeletonBlock height="18px" width="180px" />
        <SkeletonBlock height="34px" width="340px" />
        <SkeletonBlock height="110px" />
      </div>
    </div>

    <div v-else-if="showNotFound" class="state-card state-card--not-found">
      <CircleAlert :size="20" />
      <h2>{{ t('tickets.details.notFound') }}</h2>
      <p>{{ t('tickets.details.notFoundHint') }}</p>
      <button type="button" class="state-btn" @click="openList">{{ t('tickets.details.toList') }}</button>
    </div>

    <div v-else-if="showError" class="state-card state-card--error">
      <CircleAlert :size="20" />
      <h2>{{ t('tickets.details.loadError') }}</h2>
      <p>{{ pageError || t('tickets.details.connectionError') }}</p>
      <button type="button" class="state-btn" @click="loadTicket(true)">
        <RefreshCcw :size="16" />
        <span>{{ t('tickets.details.retry') }}</span>
      </button>
    </div>

    <article v-else-if="ticket || listTicket" class="ticket-card">
      <div class="ticket-top">
        <div>
          <p class="ticket-category">{{ categoryText(effectiveCategory) }}</p>
          <h2 class="ticket-title">{{ effectiveTitle }}</h2>
        </div>
        <span :class="statusClass(effectiveStatus)">{{ statusText(effectiveStatus) }}</span>
      </div>

      <div class="meta-grid">
        <div class="meta-item">
          <CalendarDays :size="16" />
          <div>
            <p class="meta-label">{{ t('tickets.details.createdAt') }}</p>
            <p class="meta-value">{{ formatTicketDate(effectiveCreatedAt) }}</p>
          </div>
        </div>
        <div class="meta-item">
          <Clock3 :size="16" />
          <div>
            <p class="meta-label">{{ t('tickets.details.status') }}</p>
            <p class="meta-value">{{ statusText(effectiveStatus) }}</p>
          </div>
        </div>
      </div>

      <section class="content-block">
        <h3>{{ t('tickets.details.description') }}</h3>
        <p>{{ textOrDash(effectiveDescription) }}</p>
      </section>

      <section class="content-block">
        <h3 class="resolution-title">
          <CheckCircle2 :size="22" />
          <span>{{ t('tickets.details.resolution') }}</span>
        </h3>
        <p>{{ textOrDash(ticket?.resolution ?? null) }}</p>
      </section>

      <section class="rating-block">
        <h3>{{ hasRating ? t('tickets.details.yourRating') : t('tickets.details.rating') }}</h3>

        <div v-if="hasRating" class="rating-readonly" :aria-label="t('tickets.details.yourRating')">
          <span
              v-for="star in 5"
              :key="`rated-${star}`"
              class="star"
              :class="{ 'star--active': star <= (ticket?.rating ?? 0) }"
          >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                fill="currentColor"
                width="24"
                height="24"
            >
              <path d="M341.5 45.1C337.4 37.1 329.1 32 320.1 32C311.1 32 302.8 37.1 298.7 45.1L225.1 189.3L65.2 214.7C56.3 216.1 48.9 222.4 46.1 231C43.3 239.6 45.6 249 51.9 255.4L166.3 369.9L141.1 529.8C139.7 538.7 143.4 547.7 150.7 553C158 558.3 167.6 559.1 175.7 555L320.1 481.6L464.4 555C472.4 559.1 482.1 558.3 489.4 553C496.7 547.7 500.4 538.8 499 529.8L473.7 369.9L588.1 255.4C594.5 249 596.7 239.6 593.9 231C591.1 222.4 583.8 216.1 574.8 214.7L415 189.3L341.5 45.1z"/>
            </svg>
          </span>
        </div>

        <div v-else-if="canSubmitRating" class="rating-actions">
          <button
              v-for="star in 5"
              :key="`rate-${star}`"
              type="button"
              class="rate-btn"
              :class="{ 'star--active': star <= hoverRating }"
              :disabled="ratingPending"
              @mouseenter="hoverRating = star"
              @mouseleave="hoverRating = 0"
              @click="submitRating(star)"
          >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 640"
                fill="currentColor"
                width="22"
                height="22"
            >
              <path d="M341.5 45.1C337.4 37.1 329.1 32 320.1 32C311.1 32 302.8 37.1 298.7 45.1L225.1 189.3L65.2 214.7C56.3 216.1 48.9 222.4 46.1 231C43.3 239.6 45.6 249 51.9 255.4L166.3 369.9L141.1 529.8C139.7 538.7 143.4 547.7 150.7 553C158 558.3 167.6 559.1 175.7 555L320.1 481.6L464.4 555C472.4 559.1 482.1 558.3 489.4 553C496.7 547.7 500.4 538.8 499 529.8L473.7 369.9L588.1 255.4C594.5 249 596.7 239.6 593.9 231C591.1 222.4 583.8 216.1 574.8 214.7L415 189.3L341.5 45.1z"/>
            </svg>
          </button>
        </div>

        <p v-else class="rating-note">{{ t('tickets.details.ratingLocked') }}</p>
        <p v-if="ratingError" class="rating-error">{{ ratingError }}</p>
      </section>

    </article>
  </section>
</template>

<style scoped>
.ticket-details-shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 4px 0 48px;
}

.page-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #111827;
}

.back-btn {
  border: none;
  background: transparent;
  color: #1f2937;
  font-size: 15px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 6px 2px;
}

.ticket-card {
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  padding: 28px;
}

.ticket-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
}

.ticket-category {
  margin: 0 0 6px;
  color: #6b7280;
  font-size: 15px;
}

.ticket-title {
  margin: 0;
  font-size: clamp(21px, 1.85vw, 34px);
  font-weight: 600;
  line-height: 1.24;
  overflow-wrap: anywhere;
  color: #0f172a;
}

.status-badge {
  font-size: 14px;
  padding: 7px 13px;
  border-radius: 999px;
  font-weight: 600;
  flex-shrink: 0;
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
  color: #b45309;
}

.meta-grid {
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 12px;
  background: #f3f4f6;
  padding: 14px 16px;
  color: #6b7280;
}

.meta-label {
  margin: 0 0 2px;
  font-size: 13px;
}

.meta-value {
  margin: 0;
  color: #0f172a;
  font-size: 18px;
  font-weight: 600;
}

.content-block {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.content-block h3 {
  margin: 0 0 10px;
  font-size: 19px;
  font-weight: 600;
  color: #0f172a;
}

.resolution-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.resolution-title :deep(svg) {
  color: #22c55e;
}

.content-block p {
  margin: 0;
  font-size: 16px;
  line-height: 1.35;
  color: #1f2937;
}

.rating-block {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.rating-block h3 {
  margin: 0 0 12px;
  font-size: 19px;
  font-weight: 600;
  color: #0f172a;
}

.rating-readonly {
  display: inline-flex;
  gap: 4px;
  font-size: 28px;
  color: #d1d5db;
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

.rate-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
}

.rate-btn svg {
  display: block;
}

.star--active {
  color: #eab308;
}

.rating-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.rate-btn {
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.rate-btn:hover:not(:disabled) {
  border-color: #2563eb;
  color: #2563eb;
}

.rate-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.rating-note {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.rating-error {
  margin-top: 10px;
  color: #b91c1c;
  font-size: 13px;
}

.state-card {
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #fff;
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.state-card h2 {
  margin: 0;
  font-size: 20px;
}

.state-card p {
  margin: 0;
  color: #4b5563;
  font-size: 14px;
}

.state-card--error {
  border-color: #fecaca;
  background: #fef2f2;
  color: #991b1b;
}

.state-card--not-found {
  border-color: #dbeafe;
  background: #f8fbff;
  color: #1e3a8a;
}

.state-btn {
  margin-top: 6px;
  border: none;
  border-radius: 10px;
  padding: 10px 14px;
  background: #2563eb;
  color: #fff;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.skeleton-column {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

html.dark .page-title {
  color: #edf3ff;
}

html.dark .back-btn {
  color: #c6d3e8;
}

html.dark .back-btn:hover {
  color: #f8fbff;
}

html.dark .ticket-card {
  background: #252a32;
  border-color: #3a414d;
  box-shadow: none;
}

html.dark .ticket-category {
  color: #a6b4c9;
}

html.dark .ticket-title {
  color: #edf3ff;
}

html.dark .meta-item {
  background: #252a32;
  border: 1px solid #3a414d;
  color: #aebbd0;
}

html.dark .meta-value {
  color: #edf3ff;
}

html.dark .content-block,
html.dark .rating-block {
  border-top-color: #3a414d;
}

html.dark .content-block h3,
html.dark .rating-block h3 {
  color: #edf3ff;
}

html.dark .content-block p {
  color: #c6d3e8;
}

html.dark .rating-note {
  color: #aebbd0;
}

html.dark .rate-btn {
  background: #252a32;
  border-color: #3a414d;
  color: #d5ddeb;
}

html.dark .rate-btn:hover:not(:disabled) {
  border-color: #f0047f;
  color: #ffd9ec;
}

html.dark .state-card {
  background: #252a32;
  border-color: #3a414d;
  color: #edf3ff;
}

html.dark .state-card p {
  color: #b9c5d9;
}

html.dark .state-card--error {
  border-color: rgba(248, 113, 113, 0.4);
  background: rgba(127, 29, 29, 0.22);
  color: #fecaca;
}

html.dark .state-card--not-found {
  border-color: rgba(240, 4, 127, 0.32);
  background: rgba(240, 4, 127, 0.12);
  color: #ffd9ec;
}

html.dark .state-btn {
  background: #f0047f;
}

html.dark .state-btn:hover {
  background: #d90371;
}

@media (max-width: 900px) {
  .page-title {
    font-size: 22px;
  }

  .ticket-title {
    font-size: 34px;
  }

  .content-block p {
    font-size: 16px;
  }
}

@media (max-width: 720px) {
  .ticket-details-shell {
    padding-top: 0;
  }

  .ticket-card {
    padding: 18px;
  }

  .ticket-top {
    flex-direction: column;
  }

  .meta-grid {
    grid-template-columns: 1fr;
  }

  .content-block h3 {
    font-size: 18px;
  }

  .content-block p {
    font-size: 15px;
  }
}
</style>