<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CalendarDays, CircleAlert, Clock3, RefreshCcw } from 'lucide-vue-next'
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
const dashboardStore = useDashboardStore()
const supportTicketsStore = useSupportTicketsStore()

const ratingPending = ref(false)
const ratingError = ref('')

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
const hasRating = computed(() => ticket.value?.rating !== null && ticket.value?.rating !== undefined)
const hasComments = computed(() => (ticket.value?.comments.length ?? 0) > 0)
const hasAttachments = computed(() => (ticket.value?.attachments.length ?? 0) > 0)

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
  const titleFromDetails = ticket.value?.title?.trim()
  if (titleFromDetails && titleFromDetails !== 'Без темы') {
    return titleFromDetails
  }

  const titleFromList = listTicket.value?.title?.trim()
  if (titleFromList) {
    return titleFromList
  }

  return 'Без темы'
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
  return ticketNumber.value ? `Заявка #${ticketNumber.value}` : 'Заявка'
})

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

function formatDateTime(raw: string): string {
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
    return '—'
  }

  return new Intl.DateTimeFormat('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed).replace(',', '')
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
  if (status === 'in_progress') return 'В обработке'
  if (status === 'resolved') return 'Решена'
  if (status === 'closed') return 'Закрыта'
  return 'Открыта'
}

function statusClass(status: TicketStatus): string {
  if (status === 'in_progress') return 'status-badge status-badge--progress'
  if (status === 'resolved') return 'status-badge status-badge--resolved'
  if (status === 'closed') return 'status-badge status-badge--closed'
  return 'status-badge status-badge--open'
}

function categoryText(category: string | null): string {
  if (!category) return 'Поддержка'
  if (category === 'SUPPORT') return 'Поддержка'
  if (category === 'TECH') return 'Технические проблемы'
  if (category === 'TARIFF') return 'Вопросы по тарифам'
  if (category === 'FINANCE') return 'Финансовые вопросы'
  if (category === 'OTHER') return 'Другое'
  if (category.toLowerCase() === 'support') return 'Поддержка'
  return category
}

function isGenericCategory(value: string | null): boolean {
  if (!value) return true
  const normalized = value.trim().toLowerCase()
  return normalized.length === 0 || normalized === 'support' || normalized === 'поддержка'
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
  await supportTicketsStore.loadTicketDetails(resolvedTicketId.value, { force })
}

async function submitRating(value: number): Promise<void> {
  if (!ticket.value || ratingPending.value || !canSubmitRating.value) {
    return
  }

  ratingPending.value = true
  ratingError.value = ''

  try {
    await supportTicketsStore.rateTicket(resolvedTicketId.value, value)
  } catch {
    ratingError.value = 'Не удалось сохранить оценку. Попробуйте снова.'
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
        <span>Назад</span>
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
      <h2>Заявка не найдена</h2>
      <p>Проверьте ссылку или вернитесь к списку заявок.</p>
      <button type="button" class="state-btn" @click="openList">К списку</button>
    </div>

    <div v-else-if="showError" class="state-card state-card--error">
      <CircleAlert :size="20" />
      <h2>Не удалось загрузить заявку</h2>
      <p>{{ pageError || 'Проверьте подключение и попробуйте снова.' }}</p>
      <button type="button" class="state-btn" @click="loadTicket(true)">
        <RefreshCcw :size="16" />
        <span>Повторить</span>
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
            <p class="meta-label">Дата подачи</p>
            <p class="meta-value">{{ formatTicketDate(effectiveCreatedAt) }}</p>
          </div>
        </div>
        <div class="meta-item">
          <Clock3 :size="16" />
          <div>
            <p class="meta-label">Статус</p>
            <p class="meta-value">{{ statusText(effectiveStatus) }}</p>
          </div>
        </div>
      </div>

      <section class="content-block">
        <h3>Описание</h3>
        <p>{{ textOrDash(effectiveDescription) }}</p>
      </section>

      <section class="content-block">
        <h3>Резолюция</h3>
        <p>{{ textOrDash(ticket?.resolution ?? null) }}</p>
      </section>

      <section class="rating-block">
        <h3>{{ hasRating ? 'Ваша оценка' : 'Оценка' }}</h3>
        <div v-if="hasRating" class="rating-readonly" aria-label="Текущая оценка">
          <span
            v-for="star in 5"
            :key="`rated-star-${star}`"
            :class="{ 'star--active': star <= (ticket?.rating ?? 0) }"
          >
            ★
          </span>
          <span class="rating-value">{{ ticket?.rating }} / 5</span>
        </div>

        <div v-else-if="canSubmitRating" class="rating-actions">
          <button
            v-for="star in 5"
            :key="`rate-star-${star}`"
            type="button"
            class="rate-btn"
            :disabled="ratingPending"
            @click="submitRating(star)"
          >
            {{ star }} ★
          </button>
        </div>

        <p v-else class="rating-note">Оценка станет доступна после статуса «Решена».</p>
        <p v-if="ratingError" class="rating-error">{{ ratingError }}</p>
      </section>

      <section v-if="hasComments && ticket" class="content-block">
        <h3>Комментарии</h3>
        <ul class="simple-list">
          <li v-for="comment in ticket.comments" :key="comment.id" class="simple-item">
            <p>{{ comment.text }}</p>
            <span>{{ textOrDash(comment.author) }} • {{ formatDateTime(comment.createdAt ?? '') }}</span>
          </li>
        </ul>
      </section>

      <section v-if="hasAttachments && ticket" class="content-block">
        <h3>Вложения</h3>
        <ul class="simple-list">
          <li v-for="attachment in ticket.attachments" :key="attachment.id" class="simple-item">
            <a
              v-if="attachment.url"
              :href="attachment.url"
              target="_blank"
              rel="noopener noreferrer"
              class="attachment-link"
            >
              {{ attachment.name }}
            </a>
            <p v-else>{{ attachment.name }}</p>
          </li>
        </ul>
      </section>
    </article>
  </section>
</template>

<style scoped>
.ticket-details-shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 18px 0 48px;
}

.page-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.page-title {
  margin: 0;
  font-size: 40px;
  font-weight: 700;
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
  font-size: clamp(28px, 2.6vw, 42px);
  font-weight: 600;
  line-height: 1.18;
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

.content-block p {
  margin: 0;
  font-size: 16px;
  line-height: 1.35;
  color: #1f2937;
}

.simple-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.simple-item {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 12px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.simple-item p {
  margin: 0;
  font-size: 15px;
  color: #1f2937;
}

.simple-item span {
  color: #6b7280;
  font-size: 13px;
}

.attachment-link {
  color: #2563eb;
  text-decoration: none;
  font-size: 15px;
  font-weight: 600;
}

.rating-block {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.rating-block h3 {
  margin: 0 0 12px;
  font-size: 20px;
  font-weight: 700;
}

.rating-readonly {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 26px;
  color: #d1d5db;
}

.star--active {
  color: #f59e0b;
}

.rating-value {
  margin-left: 8px;
  font-size: 15px;
  color: #4b5563;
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
  padding: 9px 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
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

@media (max-width: 900px) {
  .page-title {
    font-size: 32px;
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
    padding-top: 14px;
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
