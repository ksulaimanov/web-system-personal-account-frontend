<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Send } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { getTelegramLinkStatus } from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore.ts'

const { t } = useI18n()
const authStore = useAuthStore()

const isTelegramLinked = computed(() => authStore.telegramSubscribed)
const actionLabel = computed(() =>
  isTelegramLinked.value
    ? t('settings.telegram.relinkLabel')
    : t('settings.telegram.linkLabel'),
)
const actionAriaLabel = computed(() =>
  isTelegramLinked.value
    ? t('settings.telegram.relinkAriaLabel')
    : t('settings.telegram.linkAriaLabel'),
)

const TELEGRAM_BOT_URL = 'https://t.me/wspa_otp_bot?start=link'

async function loadTelegramLinkStatus() {
  try {
    const result = await getTelegramLinkStatus()
    authStore.setTelegramSubscribed(result.linked)
  } catch {
    // Keep the latest known local status if the status endpoint is temporarily unavailable.
  }
}

onMounted(() => {
  void loadTelegramLinkStatus()
})
</script>

<template>
  <section
      class="telegram-settings"
      role="region"
      :aria-label="t('settings.telegram.title')"
  >
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon" aria-hidden="true">
          <Send :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">{{ t('settings.telegram.title') }}</h2>
          <p class="card-head-desc">{{ t('settings.telegram.description') }}</p>
        </div>
      </div>

      <div class="card-body">
        <p
          class="telegram-status"
          :class="{ 'telegram-status--linked': isTelegramLinked }"
          aria-live="polite"
        >
          {{
            isTelegramLinked
              ? t('settings.telegram.statusLinked')
              : t('settings.telegram.statusNotLinked')
          }}
        </p>
        <p class="info-text">{{ t('settings.telegram.hint') }}</p>

        <a
            :href="TELEGRAM_BOT_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="telegram-btn"
            :aria-label="actionAriaLabel"
        >
          <span class="telegram-btn-icon">
            <Send :size="18" />
          </span>
          {{ actionLabel }}
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.telegram-settings {
  padding: 0;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 18px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.card-head-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #e0f2fe;
  color: #0284c7;
}

.card-head-text {
  min-width: 0;
}

.card-head-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

.card-head-desc {
  margin: 0;
  font-size: 14px;
  color: #64748b;
  line-height: 1.35;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.info-text {
  margin: 0;
  font-size: 14px;
  color: #64748b;
  line-height: 1.5;
}

.telegram-status {
  margin: 0;
  width: fit-content;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
  color: #9f1239;
  background: #ffe4e6;
}

.telegram-status--linked {
  color: #065f46;
  background: #d1fae5;
}

.telegram-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  background: #2563eb;
  color: #ffffff;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.15s;
  align-self: flex-start;
}

.telegram-btn:hover {
  background: #1d4ed8;
}

.telegram-btn-icon {
  display: flex;
  align-items: center;
}

html.dark .card {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
}

html.dark .card-head-icon {
  background: #0c4a6e;
  color: #7dd3fc;
}

html.dark .card-head-title {
  color: #f1f5f9;
}

html.dark .card-head-desc {
  color: #94a3b8;
}

html.dark .info-text {
  color: #94a3b8;
}

html.dark .telegram-status {
  color: #fecdd3;
  background: rgba(190, 24, 93, 0.28);
}

html.dark .telegram-status--linked {
  color: #86efac;
  background: rgba(20, 83, 45, 0.52);
}

html.dark .telegram-btn {
  background: #f0047f;
}

html.dark .telegram-btn:hover {
  background: #d90371;
}
</style>
