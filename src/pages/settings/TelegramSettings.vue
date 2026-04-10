<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Send } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import http from '@/services/http'
import { useAuthStore } from '@/store/authFlowStore.ts'

interface TelegramLinkStatusResponse {
  linked: boolean
}

const { t } = useI18n()
const authStore = useAuthStore()

const TELEGRAM_BOT_URL = 'https://t.me/wspa_otp_bot?start=link'

const isTelegramLinked = computed(() => authStore.telegramSubscribed)

const telegramButtonHref = computed(() =>
  isTelegramLinked.value ? undefined : TELEGRAM_BOT_URL,
)

async function loadTelegramLinkStatus() {
  try {
    const { data } = await http.get<TelegramLinkStatusResponse>('/auth/telegram/status')
    authStore.telegramSubscribed = data.linked
  } catch {
    authStore.telegramSubscribed = false
  }
}

function handleTelegramClick(event: MouseEvent) {
  if (isTelegramLinked.value) {
    event.preventDefault()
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
          <div class="card-head-top">
            <h2 class="card-head-title">{{ t('settings.telegram.title') }}</h2>

            <span
              class="telegram-status-badge"
              :class="{
                'telegram-status-badge--linked': isTelegramLinked,
                'telegram-status-badge--not-linked': !isTelegramLinked,
              }"
              aria-live="polite"
            >
              {{
                isTelegramLinked
                  ? t('settings.telegram.statusLinked')
                  : t('settings.telegram.statusNotLinked')
              }}
            </span>
          </div>

          <p class="card-head-desc">{{ t('settings.telegram.description') }}</p>
        </div>
      </div>

      <div class="card-body">
        <a
          :href="telegramButtonHref"
          target="_blank"
          rel="noopener noreferrer"
          class="telegram-btn"
          :class="{ 'telegram-btn--disabled': isTelegramLinked }"
          :aria-label="t('settings.telegram.linkAriaLabel')"
          :aria-disabled="isTelegramLinked"
          @click="handleTelegramClick"
        >
          <span class="telegram-btn-icon">
            <Send :size="18" />
          </span>
          {{ t('settings.telegram.linkLabel') }}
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
  flex: 1;
}

.card-head-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.card-head-title {
  margin: 0;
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

.telegram-status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 9999px;
  border: 1px solid transparent;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.telegram-status-badge--linked {
  color: #166534;
  background: #dcfce7;
  border-color: #86efac;
}

.telegram-status-badge--not-linked {
  color: #991b1b;
  background: #fee2e2;
  border-color: #fca5a5;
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
  transition: background 0.15s ease;
  align-self: flex-start;
  cursor: pointer;
}

.telegram-btn:hover {
  background: #1d4ed8;
}

.telegram-btn--disabled {
  background: #9ca3af;
  color: #f9fafb;
  pointer-events: none;
  cursor: not-allowed;
}

.telegram-btn--disabled:hover {
  background: #9ca3af;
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

html.dark .telegram-status-badge--linked {
  color: #bbf7d0;
  background: rgba(34, 197, 94, 0.16);
  border-color: rgba(34, 197, 94, 0.4);
}

html.dark .telegram-status-badge--not-linked {
  color: #fecaca;
  background: rgba(239, 68, 68, 0.16);
  border-color: rgba(239, 68, 68, 0.4);
}

html.dark .telegram-btn {
  background: #f0047f;
}

html.dark .telegram-btn:hover {
  background: #9c2e67;
}

html.dark .telegram-btn--disabled {
  background: #6b7280 !important;
  color: #e5e7eb;
}

html.dark .telegram-btn--disabled:hover {
  background: #6b7280;
}

@media (max-width: 460px) {

  .card-head {
    flex-direction: column;
  }
}
</style>
