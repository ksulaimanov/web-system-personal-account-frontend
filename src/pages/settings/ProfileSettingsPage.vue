<script setup lang="ts">
import { computed, onMounted, provide } from 'vue'
import { useI18n } from 'vue-i18n'

import EmailSettings from '@/pages/settings/EmailSettings.vue'
import LanguageSettings from '@/pages/settings/LanguageSettings.vue'
import PasswordSettings from '@/pages/settings/PasswordSettings.vue'
import ThemeSettings from '@/pages/settings/ThemeSettings.vue'
import { profileClient } from '@/services/profileClient.ts'
import { settingsSecurityContextKey } from '@/pages/settings/settingsSecurityContext.ts'
import { useSettingsSecurity } from '@/pages/settings/useSettingsSecurity.ts'
import { useAuthStore } from '@/store/authFlowStore.ts'
import { useSettingsPageStore } from '@/store/settingsPageStore.ts'
import { useSettingsSecurityStore } from '@/store/settingsSecurityStore.ts'

const { t } = useI18n()
const authStore = useAuthStore()
const settingsSecurity = useSettingsSecurity()
const settingsPageStore = useSettingsPageStore()
const settingsSecurityStore = useSettingsSecurityStore()

provide(settingsSecurityContextKey, settingsSecurity)

const isPageLoading = computed(() => settingsPageStore.pageState === 'loading')
const isPageError = computed(() => settingsPageStore.pageState === 'error')
const pageErrorMessage = computed(() =>
  settingsPageStore.pageError.message ?? t('settings.page.errorDescription'),
)

async function initializeSettingsPage() {
  if (settingsPageStore.pageState === 'loading') {
    return
  }

  settingsPageStore.initPage()
  settingsSecurityStore.resetOperationState()

  if (!authStore.phone.trim()) {
    settingsPageStore.markPageError({
      message: t('settings.page.missingPhone'),
      code: 'missing_phone',
    })
    return
  }

  const access = await profileClient.probeAccess()
  if (!access.ok && access.status !== 'unauthorized') {
    settingsPageStore.markPageError({
      message: t('settings.page.errorDescription'),
      code: access.status,
    })
    return
  }

  settingsPageStore.markPageReady()
}

function retryInitialization() {
  void initializeSettingsPage()
}

onMounted(() => {
  void initializeSettingsPage()
})
</script>

<template>
  <div class="profile-settings-page">
    <h1 class="settings-title">Настройки профиля</h1>
    <div
      v-if="isPageLoading"
      class="settings-state settings-state--loading"
      :aria-label="t('settings.page.loadingTitle')"
      aria-live="polite"
    >
      <div v-for="index in 3" :key="index" class="settings-skeleton-card">
        <div class="skeleton skeleton--title" />
        <div class="skeleton skeleton--text" />
        <div class="skeleton skeleton--text skeleton--short" />
      </div>
    </div>

    <div v-else-if="isPageError" class="settings-state settings-state--error" role="alert">
      <h2 class="settings-state-title">{{ t('settings.page.errorTitle') }}</h2>
      <p class="settings-state-description">{{ pageErrorMessage }}</p>
      <button class="settings-retry-btn" type="button" @click="retryInitialization">
        {{ t('settings.page.retryBtn') }}
      </button>
    </div>

    <template v-else>
      <PasswordSettings />
      <EmailSettings />
      <LanguageSettings />
      <ThemeSettings />
    </template>
  </div>
</template>

<style scoped>

.profile-settings-page {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.settings-title {
  margin-top: 30px;
  font-size: 24px;
  font-weight: 600;
  color: var(--card-foreground);
}

.settings-state {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  padding: 18px;
}

.settings-state--loading {
  display: grid;
  gap: 14px;
}

.settings-skeleton-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: grid;
  gap: 10px;
}

.skeleton {
  border-radius: 8px;
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 50%, #eef2f7 75%);
  background-size: 200% 100%;
  animation: settingsShimmer 1.25s linear infinite;
}

.skeleton--title {
  width: 180px;
  height: 20px;
}

.skeleton--text {
  width: 100%;
  height: 14px;
}

.skeleton--short {
  width: 72%;
}

.settings-state--error {
  text-align: left;
}

.settings-state-title {
  margin: 0 0 6px;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
}

.settings-state-description {
  margin: 0;
  font-size: 14px;
  line-height: 1.35;
  color: #64748b;
}

.settings-retry-btn {
  margin-top: 14px;
  height: 40px;
  border: none;
  border-radius: 10px;
  padding: 0 14px;
  background: #2563eb;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.settings-retry-btn:hover {
  background: #1d4ed8;
}

@keyframes settingsShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

html.dark .settings-state {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
}

html.dark .settings-skeleton-card {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
}

html.dark .skeleton {
  background: linear-gradient(90deg, #2d323a 25%, #3a404a 50%, #2d323a 75%);
  background-size: 200% 100%;
}

html.dark .settings-state-title {
  color: #edf3ff;
}

html.dark .settings-state-description {
  color: #b6c3dc;
}

html.dark .settings-retry-btn {
  background: #f0047f;
}

html.dark .settings-retry-btn:hover {
  background: #d90371;
}
</style>
