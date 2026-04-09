<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Component } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, House, Sliders, FileText, DollarSign, Settings } from 'lucide-vue-next'
import { ROUTE_NAMES } from '@/app/router/routeNames'
import ProfileHeaderNav from '@/components/layout/ProfileHeaderNav.vue'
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
  { issueType: 'TECH', title: 'TECH', fieldsCount: 3 },
  { issueType: 'TARIFF', title: 'TARIFF', fieldsCount: 2 },
  { issueType: 'FINANCE', title: 'FINANCE', fieldsCount: 3 },
  { issueType: 'OTHER', title: 'OTHER', fieldsCount: 2 },
]

const router = useRouter()
const { t } = useI18n()
const dashboardStore = useDashboardStore()
const auth = useAuthStore()
const session = useSessionStore()

interface Tab { key: string; label: string; icon: Component }

const tabs = computed<Tab[]>(() => [
  { key: 'home', label: t('profile.tabs.home'), icon: House },
  { key: 'services', label: t('profile.tabs.services'), icon: Sliders },
  { key: 'tickets', label: t('profile.tabs.tickets'), icon: FileText },
  { key: 'details', label: t('profile.tabs.details'), icon: DollarSign },
  { key: 'settings', label: t('profile.tabs.settings'), icon: Settings },
])

function onTabClick(tabKey: string): void {
  void router.push({
    name: ROUTE_NAMES.PROFILE,
    query: { tab: tabKey },
  })
}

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
  await router.replace({ name: ROUTE_NAMES.LOGIN_PHONE })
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
    submitError.value = t('tickets.create.form.submitError')
  } finally {
    submitPending.value = false
  }
}
</script>

<template>
  <div class="lk">
    <ProfileHeaderNav
        :title="t('profile.header.title')"
        :logout-text="t('profile.header.logout')"
        :contract="contractNumber"
        :logout-pending="logoutPending"
        :show-tabs="true"
        :tabs="tabs"
        active-tab="tickets"
        :nav-aria-label="t('profile.navAriaLabel')"
        :container-padding-x="24"
        @logout="onLogout"
        @tab-click="onTabClick"
    />

    <div class="container">
      <section class="create-shell">
        <div v-if="step === 'category'" class="create-view">
          <div class="flow-head">
            <button class="back-icon" type="button" :aria-label="t('tickets.create.back')" @click="handleBack">
              <ArrowLeft :size="20" />
            </button>
            <h1 class="page-title">{{ t('tickets.create.pageTitle') }}</h1>
          </div>

          <div class="topics-card">
            <h2 class="topics-title">{{ t('tickets.create.chooseTopic') }}</h2>
            <div class="topics-grid">
              <button
                  v-for="topic in TOPIC_OPTIONS"
                  :key="topic.issueType"
                  type="button"
                  class="topic-btn"
                  @click="chooseTopic(topic)"
              >
                <span class="topic-name">{{ t('tickets.create.topics.' + topic.issueType) }}</span>
                <span class="topic-meta">{{ t('tickets.create.fieldsCount', { count: topic.fieldsCount }) }}</span>
              </button>
            </div>
          </div>
        </div>

        <div v-else class="create-view">
          <div class="flow-head">
            <button class="back-icon" type="button" :aria-label="t('tickets.create.back')" @click="handleBack">
              <ArrowLeft :size="20" />
            </button>
            <div class="flow-title-box">
              <h1 class="page-title">{{ t('tickets.create.newTicket') }}</h1>
              <p class="flow-subtitle">{{ t('tickets.create.topics.' + selectedTopic?.issueType) }}</p>
            </div>
          </div>

          <form class="form-card" @submit.prevent="submit">
            <label class="field-group">
              <span class="field-label">{{ t('tickets.create.form.subject') }}</span>
              <input
                  v-model="form.subject"
                  class="field-control"
                  type="text"
                  maxlength="200"
                  :placeholder="t('tickets.create.form.subjectPlaceholder')"
              />
            </label>

            <label v-if="selectedTopic?.issueType === 'TECH'" class="field-group">
              <span class="field-label">{{ t('tickets.create.form.priority') }}</span>
              <select v-model="form.priority" class="field-control">
                <option value="HIGH">{{ t('tickets.create.form.priorityHigh') }}</option>
                <option value="MEDIUM">{{ t('tickets.create.form.priorityMedium') }}</option>
                <option value="LOW">{{ t('tickets.create.form.priorityLow') }}</option>
              </select>
            </label>

            <label v-if="selectedTopic?.issueType === 'FINANCE'" class="field-group">
              <span class="field-label">{{ t('tickets.create.form.financeType') }}</span>
              <select v-model="form.financeType" class="field-control">
                <option value="BILL_QUESTION">{{ t('tickets.create.form.billQuestion') }}</option>
                <option value="REFUND">{{ t('tickets.create.form.refund') }}</option>
                <option value="DEBIT_ERROR">{{ t('tickets.create.form.debitError') }}</option>
              </select>
            </label>

            <label class="field-group">
              <span class="field-label">{{ t('tickets.create.form.description') }}</span>
              <textarea
                  v-model="form.description"
                  class="field-control field-textarea"
                  rows="5"
                  :placeholder="t('tickets.create.form.descriptionPlaceholder')"
              />
            </label>

            <p v-if="submitError" class="error-msg">{{ submitError }}</p>

            <button type="submit" class="submit-btn" :disabled="!canSubmit">
              {{ submitPending ? t('tickets.create.form.submitting') : t('tickets.create.form.submit') }}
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
  padding-top: 64px;
  background: #fbf9fa;
  color: #0f172a;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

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

html.dark .lk {
  background: #131416;
  color: #e2e8f0;
}

html.dark .page-title {
  color: #edf3ff;
}

html.dark .flow-subtitle {
  color: #9eb0cf;
}

html.dark .topics-card,
html.dark .form-card {
  background: #252a32;
  border-color: #3a414d;
  box-shadow: none;
}

html.dark .topics-title {
  color: #edf3ff;
}

html.dark .topic-btn {
  background: #252a32;
  border-color: #3a414d;
}

html.dark .topic-btn:hover {
  background: #2c323b;
  border-color: #f0047f;
}

html.dark .topic-name {
  color: #edf3ff;
}

html.dark .topic-meta {
  color: #b6c3dc;
}

html.dark .field-label {
  color: #b9c5d9;
}

html.dark .field-control {
  background: #252a32;
  border-color: #3a414d;
  color: #e7edf7;
}

html.dark .field-control::placeholder {
  color: #8ea0bb;
}

html.dark .field-control:focus {
  border-color: #f0047f;
  box-shadow: 0 0 0 2px rgba(240, 4, 127, 0.16);
}

html.dark .submit-btn {
  background: #f0047f;
}

html.dark .submit-btn:hover:not(:disabled) {
  background: #d90371;
}

html.dark .submit-btn:disabled {
  background: #5e6b86;
  color: #d5deef;
}

@media (max-width: 860px) {
  .topics-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .container { padding: 0 16px; }
}

@media (max-width: 450px) {
  .topic-name {
    text-align: left;
  }
}

</style>
