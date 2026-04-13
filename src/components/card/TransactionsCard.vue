<script setup lang="ts">
import { WifiOff, ReceiptText } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useDashboardStore } from '@/store/dashboardStore'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'
import { localizeTransactionDescription } from '@/utils/transactionDescription'

const { t } = useI18n()
const store = useDashboardStore()
const emit  = defineEmits<{ (e: 'go-to-details'): void }>()

function formatAmount(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

function formatCurrency(currency: string): string {
  return currency === 'KGS' ? t('transactions.card.currencyKgs') : currency
}
</script>

<template>
  <section class="card">

    <div class="section-head">
      <h2 class="section-title">{{ t('transactions.card.title') }}</h2>
    </div>

    <template v-if="(store.transactionsState === 'idle' || store.transactionsState === 'loading') && store.transactions.length === 0">
      <div class="table-head">
        <span>{{ t('transactions.card.tableDate') }}</span>
        <span>{{ t('transactions.card.tableDesc') }}</span>
        <span class="right">{{ t('transactions.card.tableAmount') }}</span>
      </div>
      <div v-for="n in 4" :key="n" class="row row--skeleton">
        <SkeletonBlock width="90px"  height="14px" />
        <SkeletonBlock width="180px" height="14px" />
        <SkeletonBlock width="70px"  height="14px" style="margin-left:auto" />
      </div>
    </template>

    <div v-else-if="store.transactionsState === 'error'" class="block-msg block-msg--error">
      <WifiOff :size="22" class="err-icon" />
      <span>{{ t('transactions.states.error') }}</span>
    </div>

    <div v-else-if="store.transactions.length === 0" class="block-msg">
      <ReceiptText :size="28" />
      <span>{{ t('transactions.states.empty') }}</span>
    </div>

    <template v-else>
      <div class="table-head">
        <span>{{ t('transactions.card.tableDate') }}</span>
        <span>{{ t('transactions.card.tableDesc') }}</span>
        <span class="right">{{ t('transactions.card.tableAmount') }}</span>
      </div>
      <div v-for="tr in store.transactions" :key="tr.id" class="row">
        <div class="cell date-cell">{{ tr.date }}</div>
        <div class="cell desc-cell">{{ localizeTransactionDescription(tr.desc) }}</div>
        <div class="cell amount-cell right" :class="tr.amount > 0 ? 'pos' : 'neg'">
          {{ tr.amount > 0 ? `+${formatAmount(tr.amount)}` : formatAmount(tr.amount) }}&nbsp;{{ formatCurrency(tr.currency) }}
        </div>
      </div>

      <button class="details-btn" type="button" @click="emit('go-to-details')">
        {{ t('transactions.card.detailsBtn') }}
      </button>
    </template>

  </section>
</template>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.06);
  padding: 22px 24px;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--card-foreground);
  margin: 0;
}

.table-head {
  display: grid;
  grid-template-columns: 130px 1fr 150px;
  gap: 12px;
  padding: 10px 12px;
  color: var(--muted-foreground);
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.row {
  display: grid;
  grid-template-columns: 130px 1fr 150px;
  gap: 12px;
  padding: 14px 12px;
  border-top: 1px solid var(--border);
  align-items: center;
}

.row--skeleton {
  display: flex;
  gap: 12px;
  border-top: 1px solid var(--border);
  padding: 14px 12px;
  align-items: center;
}

.cell { font-size: 14px; color: var(--card-foreground); }
.date-cell  { color: var(--muted-foreground); font-size: 13px; }
.desc-cell  { color: var(--card-foreground); }
.amount-cell { font-weight: 600; }
.right      { text-align: right; }
.pos        { color: #16a34a; }
.neg        { color: #ef4444; }

.details-btn {
  display: block;
  width: 100%;
  margin-top: 14px;
  border: none;
  background: transparent;
  cursor: pointer;
  color: #2563eb;
  font-weight: 600;
  font-size: 14px;
  padding: 10px 0;
  text-align: center;
  transition: opacity 0.15s;
}
.details-btn:hover { opacity: 0.75; }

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
.block-msg--error .err-icon { color: #f97316; }

@media (max-width: 700px) {
  .table-head,
  .row { grid-template-columns: 100px 1fr 90px; }
}
@media (max-width: 480px) {
  .table-head { display: none; }
  .row {
    grid-template-columns: 1fr auto;
    grid-template-rows: auto auto;
  }
  .date-cell  { grid-column: 1; grid-row: 2; font-size: 11px; }
  .desc-cell  { grid-column: 1; grid-row: 1; }
  .amount-cell { grid-column: 2; grid-row: 1 / span 2; align-self: center; }
}
</style>
