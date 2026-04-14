<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { ReceiptText, WifiOff, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'
import TransactionDateFilter from '@/components/transactions/TransactionDateFilter.vue'
import { useDashboardStore } from '@/store/dashboardStore.ts'
import { localizeTransactionDescription } from '@/utils/transactionDescription.ts'
import { billingClient } from '@/services/billingClient.ts'

const { t } = useI18n()
const store = useDashboardStore()
const route = useRoute()

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

function thirtyDaysAgoStr(): string {
  const d = new Date()
  d.setDate(d.getDate() - 30)
  return d.toISOString().slice(0, 10)
}

function formatDateForApi(dateStr: string, isEnd: boolean): string {
  if (!dateStr) return ''
  const time = isEnd ? '23:59:59' : '00:00:00'
  return `${dateStr} ${time}`
}

onMounted(() => {
  const dateFrom = (route.query.dateFrom as string) || thirtyDaysAgoStr()
  const dateTo   = (route.query.dateTo   as string) || todayStr()
  store.loadTransactionsWithRange(
    formatDateForApi(dateFrom, false),
    formatDateForApi(dateTo,   true),
  )
})

function handleFilterApply(dateFrom: string, dateTo: string): void {
  store.loadTransactionsWithRange(dateFrom, dateTo)
}

const exportError = ref('')
const exporting = ref(false)

async function handleExport(dateFrom: string, dateTo: string): Promise<void> {
  exportError.value = ''
  exporting.value = true
  try {
    const response = await billingClient.exportTransactions({ startDate: dateFrom, endDate: dateTo })

    const disposition = response.headers['content-disposition'] as string | undefined
    let filename = 'transactions.pdf'
    if (disposition) {
      const match = disposition.match(/filename\*?=(?:UTF-8''|"?)([^";]+)"?/i)
      if (match?.[1]) filename = decodeURIComponent(match[1])
    }

    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch {
    exportError.value = 'Ошибка экспорта, попробуйте позже'
  } finally {
    exporting.value = false
  }
}

function handleRetry(): void {
  const dateFrom = (route.query.dateFrom as string) || thirtyDaysAgoStr()
  const dateTo   = (route.query.dateTo   as string) || todayStr()
  store.loadTransactionsWithRange(
    formatDateForApi(dateFrom, false),
    formatDateForApi(dateTo,   true),
  )
}

const isLoading = computed(() => store.transactionsState === 'loading')

const expenses = computed(() =>
  store.transactions.reduce((sum, tr) => tr.amount >= 0 ? sum : sum + Math.abs(tr.amount), 0),
)
const topups = computed(() =>
  store.transactions.reduce((sum, tr) => tr.amount <= 0 ? sum : sum + tr.amount, 0),
)
const total = computed(() =>
  store.transactions.reduce((sum, tr) => sum + tr.amount, 0),
)

function summaryAmount(value: number): string {
  return `${Math.abs(value).toFixed(2)} ${t('transactions.card.currencyKgs')}`
}
function rowAmount(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)} ${t('transactions.card.currencyKgs')}`
}


const currentPage = computed(() => store.transactionsCurrentPage)
const pageCount   = computed(() => store.transactionsPageCount)
const displayPage = computed(() => currentPage.value + 1)

function goToPrev() { store.setTransactionsPage(currentPage.value - 1) }
function goToNext() { store.setTransactionsPage(currentPage.value + 1) }
</script>

<template>
  <main class="details-page">
    <TransactionDateFilter
      :loading="isLoading"
      @apply="handleFilterApply"
      @export="handleExport"
    />

    <Transition name="toast-fade">
      <div v-if="exportError" class="export-toast" role="alert">
        <span>{{ exportError }}</span>
        <button class="toast-close" @click="exportError = ''">✕</button>
      </div>
    </Transition>

    <template v-if="store.transactionsState === 'loading'">
      <section class="summary-grid">
        <article v-for="n in 3" :key="`sum-skeleton-${n}`" class="summary-card">
          <SkeletonBlock width="120px" height="24px" />
          <SkeletonBlock width="180px" height="34px" />
        </article>
      </section>

      <section class="table-card">
        <div class="table-head">
          <span>{{ t('transactions.card.tableDate') }}</span>
          <span>{{ t('transactions.card.tableDesc') }}</span>
          <span class="table-head-right">{{ t('transactions.card.tableAmount') }}</span>
        </div>
        <div v-for="n in 5" :key="`row-skeleton-${n}`" class="table-row table-row--skeleton">
          <SkeletonBlock width="110px" height="14px" />
          <SkeletonBlock width="220px" height="14px" />
          <SkeletonBlock width="90px"  height="14px" />
        </div>
      </section>
    </template>

    <div v-else-if="store.transactionsState === 'error'" class="state-box state-box--error">
      <WifiOff :size="26" />
      <p>{{ t('transactions.states.error') }}</p>
      <button class="retry-btn" type="button" @click="handleRetry">
        {{ t('transactions.states.retry') }}
      </button>
    </div>

    <div v-else-if="store.transactions.length === 0" class="state-box">
      <ReceiptText :size="28" />
      <p>{{ t('transactions.states.empty') }}</p>
    </div>

    <template v-else>

      <section class="summary-grid">
        <article class="summary-card">
          <div class="summary-title-wrap">
            <span class="summary-icon summary-icon--expense" aria-hidden="true">
              <svg viewBox="0 0 24 24" class="summary-svg" fill="none">
                <path d="M4 8L9 13L13 9L20 16" /><path d="M20 16H15" /><path d="M20 16V11" />
              </svg>
            </span>
            <h3 class="summary-title">{{ t('transactions.details.expenses') }}</h3>
          </div>
          <p class="summary-value summary-value--expense">-{{ summaryAmount(expenses) }}</p>
        </article>

        <article class="summary-card">
          <div class="summary-title-wrap">
            <span class="summary-icon summary-icon--topup" aria-hidden="true">
              <svg viewBox="0 0 24 24" class="summary-svg" fill="none">
                <path d="M4 16L9 11L13 15L20 8" /><path d="M20 8H15" /><path d="M20 8V13" />
              </svg>
            </span>
            <h3 class="summary-title">{{ t('transactions.details.topups') }}</h3>
          </div>
          <p class="summary-value summary-value--topup">+{{ summaryAmount(topups) }}</p>
        </article>

        <article class="summary-card">
          <div class="summary-title-wrap">
            <h3 class="summary-title">{{ t('transactions.details.total') }}</h3>
          </div>
          <p class="summary-value" :class="total >= 0 ? 'summary-value--topup' : 'summary-value--expense'">
            {{ total < 0 ? '-' : '' }}{{ summaryAmount(total) }}
          </p>
        </article>
      </section>

      <section class="table-card">
        <div class="table-head">
          <span>{{ t('transactions.card.tableDate') }}</span>
          <span>{{ t('transactions.card.tableDesc') }}</span>
          <span class="table-head-right">{{ t('transactions.card.tableAmount') }}</span>
        </div>

        <div v-for="tr in store.transactionsPagedItems" :key="tr.id" class="table-row">
          <div class="date-cell">{{ tr.date }}</div>
          <div class="desc-cell">{{ localizeTransactionDescription(tr.desc) }}</div>
          <div class="amount-cell" :class="tr.amount > 0 ? 'amount-cell--topup' : 'amount-cell--expense'">
            {{ rowAmount(tr.amount) }}
          </div>
        </div>

        <div v-if="pageCount > 1" class="pagination">
          <button
            class="page-btn"
            type="button"
            :disabled="currentPage === 0"
            :aria-label="t('transactions.details.prevPage')"
            @click="goToPrev"
          >
            <ChevronLeft :size="18" />
          </button>

          <span class="page-info">{{ displayPage }} / {{ pageCount }}</span>

          <button
            class="page-btn"
            type="button"
            :disabled="currentPage >= pageCount - 1"
            :aria-label="t('transactions.details.nextPage')"
            @click="goToNext"
          >
            <ChevronRight :size="18" />
          </button>
        </div>
      </section>
    </template>
  </main>
</template>

<style scoped>
.details-page {
  padding: 30px 0 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.summary-card {
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--card);
  box-shadow: 0 8px 20px rgba(16, 24, 40, 0.05);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.summary-title-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
}

.summary-icon {
  width: 44px; height: 44px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.summary-svg {
  width: 20px; height: 20px;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.summary-icon--expense { color: #ef4444; background: rgba(239, 68, 68, 0.14); }
.summary-icon--topup   { color: #16a34a; background: rgba(34, 197, 94, 0.14); }

.summary-title {
  margin: 0;
  color: var(--card-foreground);
  font-size: 18px;
  font-weight: 400;
}

.summary-value {
  margin: 0;
  font-size: 30px;
  font-weight: 500;
  line-height: 1.1;
}

.summary-value--expense { color: #dc2626; }
.summary-value--topup   { color: #16a34a; }

.table-card {
  border: 1px solid var(--border);
  border-radius: 20px;
  background: var(--card);
  overflow: hidden;
  transition: background-color 0.18s ease;
}

.table-head {
  display: grid;
  grid-template-columns: 205px 1fr 180px;
  gap: 16px;
  padding: 16px 28px;
  border-bottom: 1px solid var(--border);
  color: var(--card-foreground);
  font-weight: 500;
  font-size: 16px;
}

.table-head-right { text-align: right; }

.table-row {
  display: grid;
  grid-template-columns: 205px 1fr 180px;
  gap: 16px;
  padding: 16px 28px;
  border-top: 1px solid var(--border);
  align-items: center;
  background: transparent;
  transition: background-color 0.18s ease;
}

.table-row:hover { background: rgba(148, 163, 184, 0.10); }

.table-head span:nth-child(2),
.desc-cell { padding-left: 14px; }

.table-row:first-of-type { border-top: none; }
.table-row--skeleton      { padding-top: 17px; padding-bottom: 17px; }

.date-cell   { color: var(--muted-foreground); font-size: 14px; font-weight: 400; }
.desc-cell   { color: var(--card-foreground);  font-size: 14px; font-weight: 400; }
.amount-cell { text-align: right; font-weight: 400; font-size: 14px; }

.amount-cell--expense { color: #dc2626; }
.amount-cell--topup   { color: #16a34a; }

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 16px 28px;
  border-top: 1px solid var(--border);
}

.page-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px; height: 36px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: transparent;
  color: var(--card-foreground);
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

.page-btn:hover:not(:disabled) { background: rgba(148, 163, 184, 0.12); }
.page-btn:disabled { opacity: 0.35; cursor: not-allowed; }

.page-info {
  font-size: 14px;
  font-weight: 500;
  color: var(--card-foreground);
  min-width: 60px;
  text-align: center;
}

.state-box {
  min-height: 380px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: var(--card);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--muted-foreground);
  font-size: 14px;
  font-weight: 500;
}

.state-box--error { color: #f97316; }

.retry-btn {
  margin-top: 6px;
  padding: 10px 24px;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  color: inherit;
  cursor: pointer;
  transition: opacity 0.18s ease, transform 0.1s ease;
}
.retry-btn:hover  { opacity: 0.75; }
.retry-btn:active { transform: scale(0.97); }


.export-toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  border-radius: 12px;
  color: #dc2626;
  font-size: 14px;
  font-weight: 500;
}

:root.dark .export-toast {
  background: rgba(220, 38, 38, 0.12);
  border-color: rgba(220, 38, 38, 0.3);
}

.toast-close {
  background: none; 
  border: none;
  color: inherit; 
  cursor: pointer;
  font-size: 16px; 
  padding: 0 2px;
  line-height: 1; 
  opacity: 0.7;
  transition: opacity 0.15s ease;
}

.toast-close:hover {
  opacity: 1;
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1100px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .table-card {
    overflow-x: auto;
  }

  .table-head,
  .table-row {
    min-width: 760px;
  }
}
</style>