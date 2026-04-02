<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, LogOut } from 'lucide-vue-next'
import { ROUTE_NAMES } from '@/app/router/routeNames'
import { supportClient } from '@/services/supportClient'
import { useDashboardStore } from '@/store/dashboardStore'
import { useAuthStore } from '@/store/authFlowStore'
import { useSessionStore } from '@/store/sessionStore'
import { logout as apiLogout } from '@/services/authApi'
import type {
  CreateSupportTicketPayload,
  SupportFinanceType,
  SupportIssueType,
  SupportTechPriority,
} from '@/services/supportClient'

interface TopicOption {
  issueType: SupportIssueType
  title: string
  fieldsCount: number
}

type Step = 'category' | 'form'

const TOPIC_OPTIONS: TopicOption[] = [
  { issueType: 'TECH', title: 'Технические проблемы', fieldsCount: 3 },
  { issueType: 'TARIFF', title: 'Вопросы по тарифам', fieldsCount: 2 },
  { issueType: 'FINANCE', title: 'Финансовые вопросы', fieldsCount: 3 },
  { issueType: 'OTHER', title: 'Другое', fieldsCount: 2 },
]

const router = useRouter()
const { t } = useI18n()
const dashboardStore = useDashboardStore()
const auth = useAuthStore()
const session = useSessionStore()

const contractNumber = computed(() => {
  const fromProfile = dashboardStore.profile?.contractNumber?.trim()
  if (fromProfile && fromProfile !== '—') return fromProfile
  return auth.phone || '—'
})

const logoutPending = ref(false)

async function onLogout() {
  if (logoutPending.value) return
  logoutPending.value = true
  try {
    await apiLogout()
  } catch {
  } finally {
    auth.resetSession()
    session.logout()
    logoutPending.value = false
  }
  await router.push({ name: ROUTE_NAMES.LOGIN_PHONE })
}

const step = ref<Step>('category')
const selectedTopic = ref<TopicOption | null>(null)
const submitPending = ref(false)
const submitError = ref('')

const form = reactive({
  subject: '',
  description: '',
  priority: 'MEDIUM' as SupportTechPriority,
  financeType: 'BILL_QUESTION' as SupportFinanceType,
})

const canSubmit = computed(() => {
  if (!selectedTopic.value) return false
  if (!form.subject.trim()) return false
  if (!form.description.trim()) return false
  return !submitPending.value
})

function chooseTopic(topic: TopicOption): void {
  selectedTopic.value = topic
  step.value = 'form'
  submitError.value = ''
}

function backToCategories(): void {
  step.value = 'category'
  submitError.value = ''
}

function handleBack(): void {
  if (step.value === 'form') {
    backToCategories()
  } else {
    router.back()
  }
}

function buildPayload(): CreateSupportTicketPayload {
  const payload: CreateSupportTicketPayload = {
    subject: form.subject.trim(),
    description: form.description.trim(),
    issueType: selectedTopic.value!.issueType,
  }

  if (payload.issueType === 'TECH') {
    payload.priority = form.priority
  }

  if (payload.issueType === 'FINANCE') {
    payload.financeType = form.financeType
  }

  return payload
}

async function submit(): Promise<void> {
  if (!canSubmit.value) return
  if (submitPending.value) return

  submitPending.value = true
  submitError.value = ''

  try {
    const ticketId = await supportClient.createTicket(buildPayload())

    void dashboardStore.loadTickets()

    await router.push({
      name: ROUTE_NAMES.PROFILE,
      query: { tab: 'tickets', ticketId },
    })
  } catch {
    submitError.value = 'Не удалось отправить заявку. Попробуйте снова.'
  } finally {
    submitPending.value = false
  }
}
</script>

<template>
  <div class="lk">
    <div class="header-wrapper">
      <div class="header-top">
        <div class="container">
          <header class="topbar">
            <div class="brand">
              <img class="logo" src="/logo.svg" alt="" aria-hidden="true" />
              <span class="brand-title">{{ t('profile.header.title') }}</span>
            </div>
            <div class="top-right">
              <div class="contract">{{ contractNumber }}</div>
              <button class="logout-btn" type="button" :disabled="logoutPending" @click="onLogout">
                <LogOut :size="15" />
                <span class="logout-text">{{ t('profile.header.logout') }}</span>
              </button>
            </div>
          </header>
        </div>
      </div>
    </div>

    <div class="container">
      <section class="create-shell">
        <!-- Step 1: category picker -->
        <div v-if="step === 'category'" class="create-view">
          <div class="flow-head">
            <button class="back-icon" type="button" aria-label="Назад" @click="handleBack">
              <ArrowLeft :size="20" />
            </button>
            <h1 class="page-title">Подать заявку</h1>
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

        <!-- Step 2: form -->
        <div v-else class="create-view">
          <div class="flow-head">
            <button class="back-icon" type="button" aria-label="Назад" @click="handleBack">
              <ArrowLeft :size="20" />
            </button>
            <div class="flow-title-box">
              <h1 class="page-title">Новая заявка</h1>
              <p class="flow-subtitle">{{ selectedTopic?.title }}</p>
            </div>
          </div>

          <form class="form-card" @submit.prevent="submit">
            <label class="field-group">
              <span class="field-label">Тема</span>
              <input
                v-model="form.subject"
                class="field-control"
                type="text"
                maxlength="200"
                placeholder="Кратко опишите проблему"
              />
            </label>

            <label v-if="selectedTopic?.issueType === 'TECH'" class="field-group">
              <span class="field-label">Приоритет</span>
              <select v-model="form.priority" class="field-control">
                <option value="HIGH">Высокий</option>
                <option value="MEDIUM">Средний</option>
                <option value="LOW">Низкий</option>
              </select>
            </label>

            <label v-if="selectedTopic?.issueType === 'FINANCE'" class="field-group">
              <span class="field-label">Тип обращения</span>
              <select v-model="form.financeType" class="field-control">
                <option value="BILL_QUESTION">Вопрос по счёту</option>
                <option value="REFUND">Возврат</option>
                <option value="DEBIT_ERROR">Ошибка списания</option>
              </select>
            </label>

            <label class="field-group">
              <span class="field-label">Описание</span>
              <textarea
                v-model="form.description"
                class="field-control field-textarea"
                rows="5"
                placeholder="Подробно опишите ситуацию"
              />
            </label>

            <p v-if="submitError" class="error-msg">{{ submitError }}</p>

            <button type="submit" class="submit-btn" :disabled="!canSubmit">
              {{ submitPending ? 'Отправка...' : 'Отправить' }}
            </button>
          </form>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.lk {
  min-height: 100vh;
  padding-top: 65px;
  background: #fbf9fa;
  color: #0f172a;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

.header-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  background: #fff;
}

.header-top {
  height: 64px;
}

.topbar {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  width: 34px;
  height: 34px;
  display: block;
  object-fit: contain;
  transform: translateY(2px);
  flex-shrink: 0;
}
.brand-title {
  font-weight: 600;
  font-size: 17px;
  color: #0f172a;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.contract {
  font-size: 13px;
  color: #64748b;
  min-width: 100px;
  display: flex;
  align-items: center;
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  padding: 6px 10px;
  border-radius: 8px;
  transition: background 0.15s;
}
.logout-btn:hover:not(:disabled) { background: #f1f5f9; }
.logout-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.create-shell {
  padding: 24px 0 40px;
}

.create-view {
  display: flex;
  flex-direction: column;
  gap: 30px;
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

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #111827;
}

.flow-title-box {
  display: flex;
  flex-direction: column;
}

.flow-subtitle {
  margin: 4px 0 0;
  font-size: 14px;
  color: #6b7280;
}

.topics-card,
.form-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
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

.form-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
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
  font-family: inherit;
}

.field-control:focus {
  border-color: #2563eb;
  outline: none;
}

.field-textarea {
  height: auto;
  padding: 10px 12px;
  resize: vertical;
}

.error-msg {
  margin: 0;
  font-size: 14px;
  color: #dc2626;
}

.submit-btn {
  font-family: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  gap: 6px;
  border: none;
  border-radius: 12px;
  background: #2563eb;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 24px;
  cursor: pointer;
  transition: 0.2s;
}

.submit-btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 860px) {
  .topics-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .brand-title { display: none; }
  .container { padding: 0 16px; }
}

@media (max-width: 480px) {
  .logout-text { display: none; }
  .contract { min-width: auto; }
}
</style>

