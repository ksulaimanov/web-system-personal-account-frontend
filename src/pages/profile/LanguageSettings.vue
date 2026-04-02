<script setup lang="ts">
import { Globe } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'

import type { AppLocale } from '@/i18n/localeStorage'
import { useLocaleStore } from '@/store/localeStore'
import SettingsSectionFeedback from '@/components/ui/SettingsSectionFeedback.vue'

const { t, locale } = useI18n()
const localeStore = useLocaleStore()

const savedState = ref<'idle' | 'success'>('idle')
let successTimer: ReturnType<typeof setTimeout> | null = null

const selectedLocale = computed<AppLocale>({
  get: () => locale.value as AppLocale,
  set: (v) => {
    localeStore.setLocale(v)
    savedState.value = 'success'
    if (successTimer) clearTimeout(successTimer)
    successTimer = setTimeout(() => { savedState.value = 'idle' }, 3000)
  },
})
</script>

<template>
  <section
      class="language-settings"
      role="tabpanel"
      :aria-label="t('settings.language.title')"
  >
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--language" aria-hidden="true">
          <Globe :size="22" />
        </div>
        <div class="card-head-text">
          <h2 id="settings-language-heading" class="card-head-title">
            {{ t('settings.language.title') }}
          </h2>
          <p class="card-head-desc">
            {{ t('settings.language.description') }}
          </p>
        </div>
      </div>

      <div class="card-body">
        <SettingsSectionFeedback
            :state="savedState"
            :success-message="t('settings.language.saved')"
        />

        <div
            class="language-pick"
            role="radiogroup"
            aria-labelledby="settings-language-heading"
        >
          <label
              class="language-option"
              :class="{ 'language-option--active': selectedLocale === 'ru' }"
          >
            <input
                v-model="selectedLocale"
                class="language-option-input"
                type="radio"
                name="app-locale"
                value="ru"
            />
            <span class="language-option-inner">
              <span class="language-option-label">{{ t('settings.language.optionRu') }}</span>
            </span>
          </label>
          <label
              class="language-option"
              :class="{ 'language-option--active': selectedLocale === 'ky' }"
          >
            <input
                v-model="selectedLocale"
                class="language-option-input"
                type="radio"
                name="app-locale"
                value="ky"
            />
            <span class="language-option-inner">
              <span class="language-option-label">{{ t('settings.language.optionKy') }}</span>
            </span>
          </label>
          <label
              class="language-option"
              :class="{ 'language-option--active': selectedLocale === 'en' }"
          >
            <input
                v-model="selectedLocale"
                class="language-option-input"
                type="radio"
                name="app-locale"
                value="en"
            />
            <span class="language-option-inner">
              <span class="language-option-label">{{ t('settings.language.optionEn') }}</span>
            </span>
          </label>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.language-settings {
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
}

.card-head-icon--language {
  background: #ede9fe;
  color: #7c3aed;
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

.language-pick {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.language-option {
  position: relative;
  display: block;
  margin: 0;
  cursor: pointer;
}

.language-option-input {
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

.language-option-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 12px 10px;
  border-radius: 12px;
  border: 2px solid #e6eaf2;
  background: #fff;
  transition:
      background 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;
}

.language-option--active .language-option-inner {
  border-color: #2563eb;
  background: #eff6ff;
}

.language-option:focus-within .language-option-inner {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}

.language-option-label {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  text-align: center;
  line-height: 1.25;
  transition: color 0.15s ease;
}

.language-option--active .language-option-label {
  color: #2563eb;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Dark mode */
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

html.dark .language-option-inner {
  background: #252a32;
  border-color: #3a414d;
}

html.dark .language-option--active .language-option-inner {
  border-color: #f0047f;
  background: rgba(240, 4, 127, 0.12);
}

html.dark .language-option:focus-within .language-option-inner {
  outline: 2px solid rgba(240, 4, 127, 0.35);
  outline-offset: 2px;
}

html.dark .language-option-label {
  color: #e2e8f0;
}

html.dark .language-option--active .language-option-label {
  color: #ffd9ec;
}

@media (max-width: 520px) {
  .language-pick {
    grid-template-columns: 1fr;
  }
}
</style>
