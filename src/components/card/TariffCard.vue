<script setup lang="ts">
import { Zap, WifiOff } from 'lucide-vue-next'
import { useDashboardStore } from '@/store/dashboardStore'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'

const store = useDashboardStore()
const emit  = defineEmits<{ (e: 'change-tariff'): void }>()
</script>

<template>
  <article class="card">

    <template v-if="store.tariffState === 'loading'">
      <div class="card-head">
        <SkeletonBlock width="45px" height="45px" radius="12px" />
        <SkeletonBlock width="130px" height="16px" />
      </div>
      <SkeletonBlock width="170px" height="28px" radius="8px" style="margin-bottom:8px" />
      <SkeletonBlock width="145px" height="13px"               style="margin-bottom:24px" />
      <SkeletonBlock width="100%"  height="48px" radius="12px" />
    </template>

    <div v-else-if="store.tariffState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>Тариф недоступен</span>
    </div>

    <div v-else-if="!store.tariff" class="block-error">
      Тариф не подключён
    </div>

    <template v-else>
      <div class="card-head">
        <div class="icon-box icon-box--green">
          <Zap :size="20" />
        </div>
        <span class="card-label">Тарифный план</span>
      </div>
      <div class="tariff-name">{{ store.tariff.name }}</div>
      <div class="card-price">Стоимость: {{ store.tariff.price }} сом/мес</div>
      <div class="card-sub">Следующее списание: {{ store.tariff.until }}</div>
      <button class="action-btn" type="button" @click="emit('change-tariff')">
        Изменить тариф
      </button>
    </template>

  </article>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e6eaf2;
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
.icon-box--green { background: #e8f7ee; color: #16a34a; }

.card-label {
  font-size: 15px;
  font-weight: 400;
  color: #64748b;
}

.tariff-name {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 6px;
  line-height: 1.2;
}
.card-price {
  font-size: 14px;
  color: #0f172a;
  margin-bottom: 6px;
}

.card-sub {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 20px;
  flex: 1;
}

.action-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  border: 1.5px solid #d1d9e6;
  background: #f6f8fa;
  color: #0f172a;
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  margin-top: auto;
}

.action-btn:hover {
  background: #edf0f7;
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
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}
.err-icon { color: #f97316; }
</style>
