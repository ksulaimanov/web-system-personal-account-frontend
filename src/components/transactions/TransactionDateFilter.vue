<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import BaseInput from '@/components/ui/BaseInput.vue'

const { t } = useI18n()

interface Props {
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
})

const emit = defineEmits<{
  (e: 'apply', dateFrom: string, dateTo: string): void
  (e: 'export', dateFrom: string, dateTo: string): void
}>()

const router = useRouter()
const route  = useRoute()

function todayStr(): string {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function thirtyDaysAgoStr(): string {
  const d = new Date()
  d.setDate(d.getDate() - 30)

  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')

  return `${yyyy}-${mm}-${dd}`
}

const dateFrom = ref<string>((route.query.dateFrom as string) || thirtyDaysAgoStr())
const dateTo   = ref<string>((route.query.dateTo   as string) || todayStr())

const touched = ref(false)

const dateRangeError = computed<string>(() => {
  if (!touched.value) return ''
  if (!dateFrom.value || !dateTo.value) return ''
  if (dateFrom.value > dateTo.value) {
    return t('transactions.filter.errorDateRange')
  }
  return ''
})

const isValid = computed<boolean>(() => {
  if (!dateFrom.value || !dateTo.value) return false
  return dateFrom.value <= dateTo.value
})

function formatDateForApi(dateStr: string, isEnd: boolean): string {
  if (!dateStr) return ''
  const time = isEnd ? '23:59:59' : '00:00:00'
  return `${dateStr} ${time}`
}

function handleApply(): void {
  touched.value = true
  if (!isValid.value) return

  router.replace({
    query: {
      ...route.query,
      dateFrom: dateFrom.value,
      dateTo: dateTo.value,
    },
  })

  emit('apply', formatDateForApi(dateFrom.value, false), formatDateForApi(dateTo.value, true))
}

function handleDateChange(): void {
  if (touched.value) {
    touched.value = true
  }
}

function handleExport(): void {
  if (!isValid.value) return
  emit('export', formatDateForApi(dateFrom.value, false), formatDateForApi(dateTo.value, true))
}
</script>

<template>
  <section class="filter-card">
    <div class="filter-header">
      <div class="filter-header-text">
        <h2 class="filter-title">{{ t('transactions.filter.title') }}</h2>
        <p class="filter-subtitle">{{ t('transactions.filter.subtitle') }}</p>
      </div>

      <button
          class="export-btn"
          type="button"
          :aria-label="t('transactions.filter.exportBtn')"
          @click="handleExport"
      >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>{{ t('transactions.filter.exportBtn') }}</span>
      </button>
    </div>

    <div class="filter-fields">
      <BaseInput
          v-model="dateFrom"
          :label="t('transactions.filter.dateFrom')"
          type="date"
          :max="dateTo || todayStr()"
          :error="touched && !dateFrom ? t('transactions.filter.errorDateRequired') : ''"
          @change="handleDateChange"
      />

      <BaseInput
          v-model="dateTo"
          :label="t('transactions.filter.dateTo')"
          type="date"
          :min="dateFrom || undefined"
          :max="todayStr()"
          :error="touched && !dateTo ? t('transactions.filter.errorDateRequired') : dateRangeError"
          @change="handleDateChange"
      />

      <div class="filter-action">
        <button
            class="show-btn"
            type="button"
            :disabled="touched && !isValid || props.loading"
            @click="handleApply"
        >
          <span v-if="props.loading" class="btn-spinner" aria-hidden="true" />
          {{ props.loading ? t('transactions.filter.loadingBtn') : t('transactions.filter.showBtn') }}
        </button>
      </div>
    </div>

    <p v-if="touched && dateRangeError" class="range-error" role="alert">
      {{ dateRangeError }}
    </p>
  </section>
</template>

<style scoped>
.filter-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 20px;
  box-shadow: 0 8px 20px rgba(16, 24, 40, 0.05);
  padding: 24px 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.filter-header-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.filter-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--card-foreground);
  margin: 0 0 5px 0;
}

.filter-subtitle {
  font-size: 16px;
  color: var(--muted-foreground);
  margin: 0;
}

.export-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.1s ease;
  white-space: nowrap;
  flex-shrink: 0;
}

.export-btn:hover {
  background: #1d4ed8;
}

.export-btn:active {
  transform: scale(0.97);
}

.filter-fields {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 16px;
  align-items: end;
}

.filter-action {
  display: flex;
  align-items: flex-end;
  padding-bottom: 0;
}

.show-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 56px;
  padding: 0 28px;
  background: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.18s ease, opacity 0.18s ease, transform 0.1s ease;
}

.show-btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.show-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.show-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.range-error {
  margin-top: -8px;
  font-size: 13px;
  color: #ef4444;
}

@media (max-width: 760px) {
  .filter-fields {
    grid-template-columns: 1fr 1fr;
  }

  .filter-action {
    grid-column: 1 / -1;
  }

  .show-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 520px) {
  .filter-card {
    padding: 18px 16px;
  }

  .filter-fields {
    grid-template-columns: 1fr;
  }

  .filter-title {
    font-size: 18px;
  }
}
</style>