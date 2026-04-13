<script setup lang="ts">
import { CircleAlert, WifiOff } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useDashboardStore } from '@/store/dashboardStore'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'

const { t } = useI18n()
const store = useDashboardStore()
const emit  = defineEmits<{ (e: 'go-to-support'): void }>()
</script>

<template>
  <article class="card">

    <template v-if="(store.ticketsState === 'idle' || store.ticketsState === 'loading') && store.tickets.length === 0">
      <div class="card-head">
        <SkeletonBlock width="45px" height="45px" radius="12px" />
        <SkeletonBlock width="140px" height="16px" />
      </div>
      <SkeletonBlock width="60px"  height="44px" radius="8px" style="margin-bottom:8px" />
      <SkeletonBlock width="120px" height="13px"              style="margin-bottom:24px" />
      <SkeletonBlock width="100%"  height="48px" radius="12px" />
    </template>

    <div v-else-if="store.ticketsState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>{{ t('dashboard.tickets.error') }}</span>
    </div>

    <template v-else>
      <div class="card-head">
        <div class="icon-box icon-box--orange">
          <CircleAlert :size="20" />
        </div>
        <span class="card-label">{{ t('dashboard.tickets.label') }}</span>
      </div>

      <div class="count" :class="store.activeTicketsCount === 0 ? 'count--zero' : 'count--active'">
        {{ store.activeTicketsCount }}
      </div>
      <div class="card-sub">
        {{ store.activeTicketsCount === 0 ? t('dashboard.tickets.zeroSub') : t('dashboard.tickets.activeSub') }}
      </div>

      <button class="action-btn" type="button" @click="emit('go-to-support')">
        {{ t('dashboard.tickets.goToSupportBtn') }}
      </button>
    </template>

  </article>
</template>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.06);
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.icon-box {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.icon-box--orange { background: #fff3e8; color: #f97316; }

.card-label {
  font-size: 15px;
  font-weight: 400;
  color: var(--muted-foreground);
}

.count {
  font-size: 40px;
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 4px;
}
.count--active { color: #f97316; }
.count--zero   { color: #22c55e; }

.card-sub {
  font-size: 13px;
  color: var(--muted-foreground);
  margin-bottom: 20px;
  flex: 1;
}

.action-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  border: 1.5px solid var(--border);
  background: var(--muted);
  color: var(--card-foreground);
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  margin-top: auto;
}
.action-btn:hover {
  background: var(--accent);
  border-color: #2563eb;
}

.block-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  min-height: 120px;
  color: var(--muted-foreground);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}
.err-icon { color: #f97316; }
</style>
