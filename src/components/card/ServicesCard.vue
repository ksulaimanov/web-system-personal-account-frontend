<script setup lang="ts">
import { ArrowRight, WifiOff, PackageOpen } from 'lucide-vue-next'
import { useDashboardStore } from '../../store/dashboardStore'
import SkeletonBlock from './SkeletonBlock.vue'

const store = useDashboardStore()
const emit  = defineEmits<{ (e: 'go-to-services'): void }>()
</script>

<template>
  <section class="card">

    <div class="section-head">
      <h2 class="section-title">Подключённые услуги</h2>
      <button class="link-btn" type="button" @click="emit('go-to-services')">
        Все услуги <ArrowRight :size="13" class="link-icon" />
      </button>
    </div>

    <div v-if="store.servicesState === 'loading'" class="grid">
      <div v-for="n in 4" :key="n" class="service-row">
        <div class="service-text">
          <SkeletonBlock width="140px" height="14px" style="margin-bottom:6px" />
          <SkeletonBlock width="100px" height="12px" />
        </div>
        <SkeletonBlock width="46px" height="26px" radius="999px" />
      </div>
    </div>

    <div v-else-if="store.servicesState === 'error'" class="block-msg block-msg--error">
      <WifiOff :size="22" class="err-icon" />
      <span>Услуги временно недоступны</span>
    </div>

    <div v-else-if="store.services.length === 0" class="block-msg">
      <PackageOpen :size="28" />
      <span>Нет подключённых услуг</span>
    </div>

    <div v-else class="grid">
      <div v-for="svc in store.services" :key="svc.id" class="service-row">
        <div class="service-text">
          <div class="service-name">{{ svc.title }}</div>
          <div class="service-desc">{{ svc.desc }}</div>
          <div v-if="svc.price !== null" class="service-price">
            {{ svc.price }} {{ svc.currency === 'KGS' ? 'сом' : svc.currency }}
          </div>
        </div>
        <span class="status-chip">Подключена</span>
      </div>
    </div>

  </section>
</template>

<style scoped>
.card {
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.06);
  padding: 22px 24px;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}
.link-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  transition: opacity 0.15s;
}
.link-btn:hover { opacity: 0.75; }
.link-icon { flex-shrink: 0; }

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.service-row {
  border: 1px solid #eef2f7;
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fff;
}
.service-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 3px;
}
.service-desc {
  font-size: 12px;
  color: #64748b;
}
.service-price {
  font-size: 12px;
  color: #0f172a;
  margin-top: 4px;
  font-weight: 600;
}

.status-chip {
  font-size: 12px;
  font-weight: 600;
  color: #16a34a;
  background: #dcfce7;
  border: 1px solid #bbf7d0;
  border-radius: 999px;
  padding: 6px 10px;
  white-space: nowrap;
}

.block-msg {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 32px 0;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
}
.block-msg--error .err-icon { color: #f97316; }

@media (max-width: 640px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
