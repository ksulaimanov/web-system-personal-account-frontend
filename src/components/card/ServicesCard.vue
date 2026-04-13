<script setup lang="ts">
import { ArrowRight, WifiOff, PackageOpen } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useServicesStore } from '@/store/servicesStore'
import SkeletonBlock from '@/components/card/SkeletonBlock.vue'
import { ref, computed } from 'vue'

const { t } = useI18n()
const store = useServicesStore()
const emit  = defineEmits<{ (e: 'go-to-services'): void }>()
const showAll = ref(false)

const visibleServices = computed(() => {
  if (showAll.value) {
    return store.enabledServices
  }
  return store.enabledServices.slice(0, 4)
})

function serviceKey(str: string): string {
  return str
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-zа-яё0-9_]/gi, '')
}
</script>

<template>
  <section class="card">

    <div class="section-head">
      <h2 class="section-title">{{ t('services.card.title') }}</h2>
      <button class="link-btn" type="button" @click="emit('go-to-services')">
        {{ t('services.card.allServicesBtn') }} <ArrowRight :size="13" class="link-icon" />
      </button>
    </div>

    <div v-if="(store.catalogState === 'idle' || store.catalogState === 'loading') && store.enabledServices.length === 0 && store.availableServices.length === 0" class="grid">
      <div v-for="n in 4" :key="n" class="service-row">
        <div class="service-text">
          <SkeletonBlock width="140px" height="14px" style="margin-bottom:6px" />
          <SkeletonBlock width="100px" height="12px" />
        </div>
        <SkeletonBlock width="46px" height="26px" radius="999px" />
      </div>
    </div>

    <div v-else-if="store.catalogState === 'error'" class="block-msg block-msg--error">
      <WifiOff :size="22" class="err-icon" />
      <span>{{ t('services.states.errorCard') }}</span>
    </div>

    <div v-else-if="store.enabledServices.length === 0" class="block-msg">
      <PackageOpen :size="28" />
      <span>{{ t('services.states.emptyEnabled') }}</span>
    </div>

    <div v-else class="grid">
      <div
          v-for="svc in visibleServices"
          :key="svc.id"
          class="service-row"
          :class="{ 'service-row--pending': store.isServicePending(svc.id) }"
      >
        <div class="service-text">
          <div class="service-name">{{ t(`catalog.${serviceKey(svc.title)}`, svc.title) }}</div>
          <div class="service-desc">{{ t(`catalog.${serviceKey(svc.subTitle)}`, svc.subTitle) }}</div>
          <div class="service-price">
            {{ svc.cost }} {{ t('services.card.currency') }}
          </div>
        </div>
        <label class="toggle" :class="{ 'toggle--pending': store.isServicePending(svc.id) }">
          <input
              type="checkbox"
              :checked="store.getEffectiveEnabled(svc)"
              :disabled="store.isServicePending(svc.id)"
              @change="store.toggleService(svc)"
          />
          <span class="slider" aria-hidden="true" />
        </label>
      </div>
    </div>
    <div v-if="store.enabledServices.length > 4" class="show-more">
      <button class="show-more-btn" @click="showAll = !showAll">
        {{ showAll ? 'Скрыть' : 'Показать все активные услуги' }}
      </button>
    </div>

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

.show-more {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.show-more-btn {
  border: none;
  background: transparent;
  color: #2563eb;
  font-weight: 600;
  cursor: pointer;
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
  color: var(--card-foreground);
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
.error-banner {
  grid-column: 1 / -1;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
}

.service-row {
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: var(--card);
}
.service-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--card-foreground);
  margin-bottom: 3px;
}
.service-desc {
  font-size: 14px;
  color: var(--muted-foreground);
}
.service-price {
  font-size: 16px;
  color: var(--card-foreground);
  margin-top: 4px;
  font-weight: 600;
}
.toggle {
  position: relative;
  width: 46px;
  height: 26px;
  display: inline-block;
  flex-shrink: 0;
  cursor: pointer;
}
.toggle input { opacity: 0; width: 0; height: 0; }
.slider {
  position: absolute;
  inset: 0;
  background: var(--muted-foreground);
  border-radius: 999px;
  transition: background 0.2s;
}
.slider::after {
  content: '';
  position: absolute;
  left: 3px; top: 3px;
  width: 20px; height: 20px;
  background: #fff;
  border-radius: 999px;
  box-shadow: 0 2px 6px rgba(16, 24, 40, 0.14);
  transition: transform 0.2s;
}
.toggle input:checked + .slider { background: #22c55e }
.toggle input:checked + .slider::after { transform: translateX(20px); }
.toggle input:disabled { cursor: not-allowed; }
.toggle--pending {
  opacity: 0.55;
  pointer-events: none;
}
.toggle--pending .slider::after {
  animation: pulse-dot 1s infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.service-row--pending {
  opacity: 0.75;
  pointer-events: none;
}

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

@media (max-width: 640px) {
  .grid { grid-template-columns: 1fr; }
}
</style>
