<script lang="ts">
export interface TicketsPageExposed {
  openCreateFlow: () => void
  openList: () => void
  openTicketDetails: (ticketId: string) => void
  submitTicket: () => Promise<void>
}
</script>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, CalendarDays, Eye, Plus } from 'lucide-vue-next'
import { useDashboardStore } from '@/store/dashboardStore'
import SupportTicketDetailsPage from '@/pages/support/SupportTicketDetailsPage.vue'
import type {
  CreateSupportTicketPayload,
  SupportFinanceType,
  SupportIssueType,
  SupportTechPriority,
  Ticket,
  TicketStatus,
} from '@/services/supportClient'

type TicketsFlow = 'list' | 'category' | 'form' | 'details'
type TicketFilterStatus = 'all' | TicketStatus

interface TopicOption {
  issueType: SupportIssueType
  title: string
  fieldsCount: number
}

const TOPIC_OPTIONS: TopicOption[] = [
  { issueType: 'TECH', title: 'Технические проблемы', fieldsCount: 3 },
  { issueType: 'TARIFF', title: 'Вопросы по тарифам', fieldsCount: 2 },
  { issueType: 'FINANCE', title: 'Финансовые вопросы', fieldsCount: 3 },
  { issueType: 'OTHER', title: 'Другое', fieldsCount: 2 },
]

const route = useRoute()
const router = useRouter()
const store = useDashboardStore()
const flow = ref<TicketsFlow>('list')
const selectedTicketId = ref<string | null>(null)
const selectedTopic = ref<TopicOption | null>(null)
const submitPending = ref(false)
const submitError = ref('')

const statusFilter = ref<TicketFilterStatus>('all')
const startDate = ref('')
const endDate = ref('')

const form = reactive({
  subject: '',
  description: '',
  priority: 'MEDIUM' as SupportTechPriority,
  financeType: 'BILL_QUESTION' as SupportFinanceType,
})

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

const canSubmit = computed(() => {
  const hasSubject = form.subject.trim().length > 0
  const hasDescription = form.description.trim().length > 0
  return hasSubject && hasDescription && !submitPending.value && selectedTopic.value !== null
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

function ticketRating(ticket: Ticket): number | null {
  if (typeof ticket.rating !== 'number') return null
  if (!Number.isFinite(ticket.rating)) return null
  const normalized = Math.max(1, Math.min(5, Math.round(ticket.rating)))
  return normalized
}

function ticketRatingHint(ticket: Ticket): string {
  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    return 'Оценка не выставлена'
  }

  return 'Оценка после решения'
}

function resetForm(): void {
  form.subject = ''
  form.description = ''
  form.priority = 'MEDIUM'
  form.financeType = 'BILL_QUESTION'
  submitError.value = ''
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
  selectedTopic.value = null
  resetForm()
  syncTicketsQuery()
}

function openCreateFlow(): void {
  flow.value = 'category'
  selectedTicketId.value = null
  selectedTopic.value = null
  resetForm()
  syncTicketsQuery()
}

function chooseTopic(option: TopicOption): void {
  selectedTopic.value = option
  flow.value = 'form'
  submitError.value = ''
  syncTicketsQuery()
}

function backFromForm(): void {
  flow.value = 'category'
  submitError.value = ''
  syncTicketsQuery()
}

function openTicketDetails(ticketId: string): void {
  selectedTicketId.value = ticketId
  flow.value = 'details'
  syncTicketsQuery(ticketId)
}

function buildPayload(): CreateSupportTicketPayload | null {
  if (!selectedTopic.value) return null

  const payload: CreateSupportTicketPayload = {
    subject: form.subject.trim(),
    description: form.description.trim(),
    issueType: selectedTopic.value.issueType,
  }

  if (payload.issueType === 'TECH') {
    payload.priority = form.priority
  }

  if (payload.issueType === 'FINANCE') {
    payload.financeType = form.financeType
  }

  return payload
}

async function submitTicket(): Promise<void> {
  if (!canSubmit.value) {
    submitError.value = 'Заполните обязательные поля заявки.'
    return
  }

  const payload = buildPayload()
  if (!payload) return

  submitPending.value = true
  submitError.value = ''

  try {
    await store.createTicket(payload)
    openList()
  } catch {
    submitError.value = 'Не удалось отправить заявку. Попробуйте снова.'
  } finally {
    submitPending.value = false
  }
}

onMounted(() => {
  if (store.ticketsState === 'idle' || store.ticketsState === 'error') {
    store.loadTickets()
  }
})

defineExpose<TicketsPageExposed>({
  openCreateFlow,
  openList,
  openTicketDetails,
  submitTicket,
})
</script>

<template>
  <section class="tickets-shell">
    <div v-if="flow === 'list'" class="tickets-view">
      <div class="tickets-head">
        <h1 class="tickets-title">История заявок</h1>
        <button class="create-btn" type="button" @click="openCreateFlow">
          <Plus :size="20" />
          <span>Подать заявку</span>
        </button>
      </div>

      <div class="tickets-card">
        <div class="filters-grid">
          <label class="field-group">
            <span class="field-label">Статус</span>
            <select v-model="statusFilter" class="field-control" aria-label="Фильтр по статусу">
              <option value="all">Все заявки</option>
              <option value="open">Открыта</option>
              <option value="in_progress">В обработке</option>
              <option value="resolved">Решена</option>
              <option value="closed">Закрыта</option>
            </select>
          </label>

          <label class="field-group">
            <span class="field-label">Дата начала</span>
            <input v-model="startDate" class="field-control" type="date" aria-label="Дата начала" />
          </label>

          <label class="field-group">
            <span class="field-label">Дата окончания</span>
            <input v-model="endDate" class="field-control" type="date" aria-label="Дата окончания" />
          </label>
        </div>

        <div v-if="store.ticketsState === 'loading'" class="list-placeholder">Загрузка заявок...</div>
        <div v-else-if="store.ticketsState === 'error'" class="list-error">Не удалось загрузить историю заявок.</div>
        <div v-else-if="filteredTickets.length === 0" class="list-placeholder">Заявки по выбранным фильтрам не найдены.</div>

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
                  Создана: {{ formatDisplayDate(ticket.createdAt) }}
                </span>
                <span class="meta-line">
                  <CalendarDays :size="17" />
                  Изменена: {{ formatDisplayDate(ticket.updatedAt || ticket.createdAt) }}
                </span>
              </div>

              <div v-if="ticketRating(ticket)" class="ticket-rating" aria-label="Оценка">
                <span
                  v-for="starIndex in 5"
                  :key="`star-${ticket.id}-${starIndex}`"
                  :class="{ 'star--active': starIndex <= (ticketRating(ticket) ?? 0) }"
                >
                  ★
                </span>
              </div>
              <p v-else class="ticket-rating-empty">{{ ticketRatingHint(ticket) }}</p>
            </div>

            <div class="ticket-side">
              <span :class="statusClass(ticket.status)">{{ statusText(ticket.status) }}</span>
              <button type="button" class="details-btn" @click="openTicketDetails(ticket.id)">
                <Eye :size="17" />
                Детали
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>

    <div v-else-if="flow === 'category'" class="tickets-view">
      <div class="flow-head">
        <button class="back-icon" type="button" @click="openList" aria-label="Назад">
          <ArrowLeft :size="20" />
        </button>
        <h1 class="tickets-title">Подать заявку</h1>
      </div>

      <div class="topics-card">
        <h2 class="topics-title">Выберите тематику обращения</h2>
        <div class="topics-grid">
          <button
            v-for="topic in TOPIC_OPTIONS"
            :key="topic.issueType"
            type="button"
            class="topic-btn"
            @click="chooseTopic(topic)"
          >
            <span class="topic-name">{{ topic.title }}</span>
            <span class="topic-meta">{{ topic.fieldsCount }} полей для заполнения</span>
          </button>
        </div>
      </div>
    </div>

    <div v-else-if="flow === 'form'" class="tickets-view">
      <div class="flow-head flow-head--stack">
        <button class="back-icon" type="button" @click="backFromForm" aria-label="Назад">
          <ArrowLeft :size="20" />
        </button>
        <div class="flow-title-box">
          <h1 class="tickets-title">Новая заявка</h1>
          <p class="flow-subtitle">{{ selectedTopic?.title || 'Поддержка' }}</p>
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
  padding: 24px 0 40px;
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

.tickets-card,
.topics-card,
.form-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.tickets-card {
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

.ticket-item {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 14px 16px;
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
  margin: 0 0 6px;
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
  margin-top: 6px;
  font-size: 24px;
  color: #d1d5db;
}

.star--active {
  color: #facc15;
}

.ticket-rating-empty {
  margin: 8px 0 0;
  font-size: 13px;
  color: #6b7280;
}

.ticket-side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  flex-shrink: 0;
  min-width: 136px;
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
  padding: 0;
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

.flow-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back-icon {
  border: none;
  background: none;
  display: flex;
  width: 27px;
  cursor: pointer;
}

.topics-card {
  padding: 20px;
}

.topics-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 14px;
}

.topics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.topic-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 24px;

  background: #fff;
  cursor: pointer;
  transition: 0.2s;

  gap: 6px;
}

.topic-btn:hover {
  border-color: #2563eb;
  background: #f8f8f8;
}

.topic-name {
  font-size: 18px;
  font-weight: 600;
}

.topic-meta {
  font-size: 14px;
  color: #6b7280;
}

@media (max-width: 860px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }

  .topics-grid {
    grid-template-columns: 1fr;
  }

  .ticket-item {
    flex-direction: column;
  }

  .ticket-side {
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
  }
}
</style>
