<script setup lang="ts">
import { Wallet, WifiOff } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useDashboardStore } from '@/store/dashboardStore'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'

const { t } = useI18n()
const store = useDashboardStore()
</script>

<template>
  <article class="balance-card">

    <template v-if="(store.profileState === 'loading' || store.profileState === 'idle') && !store.profile">
      <div class="card-head">
        <SkeletonBlock width="45px" height="45px" radius="12px" />
        <SkeletonBlock width="80px" height="18px" style="background:rgba(255,255,255,0.3)" />
      </div>
      <SkeletonBlock width="150px" height="52px" radius="10px" style="margin-bottom:10px;background:rgba(255,255,255,0.3)" />
      <SkeletonBlock width="190px" height="14px" style="background:rgba(255,255,255,0.3)" />
    </template>

    <div v-else-if="store.profileState === 'error'" class="block-error">
      <WifiOff :size="22" />
      <span>{{ t('dashboard.balance.error') }}</span>
    </div>

    <div v-else-if="!store.profile" class="block-error">
      {{ t('dashboard.balance.noData') }}
    </div>

    <template v-else>
      <div class="card-head">
        <div class="icon-box">
          <Wallet class="balance-icon" :size="20" :stroke-width="2.2" />
        </div>
        <span class="card-label">{{ t('dashboard.balance.label') }}</span>
      </div>
      <div class="amount">{{ store.profile.balance }}&nbsp;<span class="currency">

        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 26" width="30" height="30">
          <path 
            d="M18 6c-1.5-2-3.5-3-6-3-4 0-7 3-7 9s3 9 7 9c2.5 0 4.5-1 6-3l-2-1.5c-1 1.2-2.3 2-4 2-2.8 0-5-2.5-5-6.5S9.2 5.5 12 5.5c1.7 0 3 .8 4 2L18 6z"
            fill="currentColor"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linejoin="round"
          />

          <path d="M5 24h14" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>
        </svg>
        </span>
      </div>
      <div class="hint">{{ t('dashboard.balance.hint') }}</div>
    </template>

  </article>
</template>

<style scoped>
.balance-card {
  background: linear-gradient(135deg, #c800de 0%, #c6005c 100%) !important;
  border: 1px solid #d946ef !important;
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(200, 0, 94, 0.28);
  padding: 24px;
  color: #fff;
  position: relative;
  overflow: hidden;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}

.balance-card::before,
.balance-card::after {
  content: '';
  position: absolute;
  width: 160px;
  height: 160px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.10);
  pointer-events: none;
}
.balance-card::before { top: -70px;    right: -70px;  }
.balance-card::after  { bottom: -100px; left: -100px;  }
.balance-card > * { position: relative; z-index: 1; }

.card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}

.icon-box {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #fff;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
}

.balance-icon {
  color: #ffffff;
  fill: none;
  stroke: currentColor;
}

.card-label {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.amount {
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  margin-bottom: 10px;
  color: #fff;
}
.currency { font-weight: 700; opacity: 0.95; }

.hint {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.88);
}

.block-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  opacity: 0.85;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  color: #fff;
}
</style>
