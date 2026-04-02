<script setup lang="ts">
import { Moon, Palette, Sun } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import { useThemeStore } from '@/store/themeStore'
import type { Theme } from '@/store/themeStore'
import SettingsSectionFeedback from '@/components/ui/SettingsSectionFeedback.vue'

const { t } = useI18n()
const themeStore = useThemeStore()

const savedState = ref<'idle' | 'success'>('idle')
let successTimer: ReturnType<typeof setTimeout> | null = null

const theme = computed<Theme>({
  get: () => themeStore.theme,
  set: (value) => {
    themeStore.setTheme(value)
    savedState.value = 'success'
    if (successTimer) clearTimeout(successTimer)
    successTimer = setTimeout(() => { savedState.value = 'idle' }, 3000)
  },
})
</script>

<template>
  <section class="theme-settings" role="tabpanel" :aria-label="t('settings.theme.title')">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon" aria-hidden="true">
          <Palette :size="22" />
        </div>
        <div class="card-head-text">
          <h2 id="theme-appearance-heading" class="card-head-title">{{ t('settings.theme.title') }}</h2>
          <p class="card-head-desc">{{ t('settings.theme.description') }}</p>
        </div>
      </div>

      <div class="card-body">
        <SettingsSectionFeedback
            :state="savedState"
            :success-message="t('settings.theme.saved')"
        />

        <div
            class="theme-pick"
            role="radiogroup"
            aria-labelledby="theme-appearance-heading"
        >
          <label
              class="theme-option"
              :class="{ 'theme-option--active': theme === 'light' }"
          >
            <input v-model="theme" class="theme-option-input" type="radio" value="light" />
            <span class="theme-option-inner">
              <span class="theme-option-icon" aria-hidden="true">
                <Sun :size="28" />
              </span>
              <span class="theme-option-label">{{ t('settings.theme.optionLight') }}</span>
            </span>
          </label>
          <label
              class="theme-option"
              :class="{ 'theme-option--active': theme === 'dark' }"
          >
            <input v-model="theme" class="theme-option-input" type="radio" value="dark" />
            <span class="theme-option-inner">
              <span class="theme-option-icon" aria-hidden="true">
                <Moon :size="28" />
              </span>
              <span class="theme-option-label">{{ t('settings.theme.optionDark') }}</span>
            </span>
          </label>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.theme-settings {
  padding: 24px 0 40px;
}

.card {
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 16px;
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
  background: #ffedd5;
  color: #ea580c;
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

.theme-pick {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.theme-option {
  position: relative;
  display: block;
  cursor: pointer;
  margin: 0;
}

.theme-option-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.theme-option-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 112px;
  padding: 16px 12px;
  border-radius: 12px;
  border: 2px solid #e6eaf2;
  background: #fff;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.theme-option--active .theme-option-inner {
  border-color: #f0047f;
  background: #ffffff;
  box-shadow: inset 0 0 0 1px rgba(240, 4, 127, 0.2);
}

.theme-option-icon {
  display: flex;
  color: #f59e0b;
}

.theme-option:focus-within .theme-option-inner {
  outline: 2px solid rgba(240, 4, 127, 0.35);
  outline-offset: 2px;
}

.theme-option-label {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}

.theme-option--active .theme-option-label {
  color: #bd0064;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

html.dark .card {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
}

html.dark .card-head-title {
  color: #f1f5f9;
}

html.dark .card-head-desc {
  color: #94a3b8;
}

html.dark .theme-option-inner {
  background: #0f172a;
  border-color: rgba(255, 255, 255, 0.1);
}

html.dark .theme-option--active .theme-option-inner {
  border-color: #f0047f;
  background: rgba(240, 4, 127, 0.18);
}

html.dark .theme-option-label {
  color: #e2e8f0;
}

html.dark .theme-option--active .theme-option-label {
  color: #ffd9ec;
}
</style>
