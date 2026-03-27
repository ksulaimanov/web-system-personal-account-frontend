<script setup lang="ts">
import { Moon, Palette, Sun } from 'lucide-vue-next'
import { computed, ref } from 'vue'

type ThemeMode = 'light' | 'dark'

const theme = ref<ThemeMode>('light')
const themeLabel = computed(() => (theme.value === 'light' ? 'Светлая' : 'Тёмная'))
</script>

<template>
  <section class="theme-settings" role="tabpanel" aria-label="Настройки темы">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon" aria-hidden="true">
          <Palette :size="22" />
        </div>
        <div class="card-head-text">
          <h2 id="theme-appearance-heading" class="card-head-title">Тема оформления</h2>
          <p class="card-head-desc">Выберите светлую или тёмную тему</p>
        </div>
      </div>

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
            <span class="theme-option-label">Светлая</span>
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
            <span class="theme-option-label">Тёмная</span>
          </span>
        </label>
      </div>
      <p class="current-theme">
        Текущая тема: <strong>{{ themeLabel }}</strong>
      </p>

      <div class="preview" :class="`preview--${theme}`">
        <p class="preview-title">{{ themeLabel }} тема</p>
        <p class="preview-text">Локальный предпросмотр изменения темы.</p>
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
  margin-bottom: 12px;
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
  border-color: #2563eb;
  background: #eff6ff;
}

.theme-option-icon {
  display: flex;
  color: #f59e0b;
}

.theme-option:focus-within .theme-option-inner {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
}

.theme-option-label {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}

.current-theme {
  margin: 0 0 12px;
  font-size: 15px;
  color: #334155;
}

.preview {
  border-radius: 12px;
  padding: 14px;
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.preview-title {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
}

.preview-text {
  margin: 0;
  font-size: 13px;
}

.preview--light {
  background: #f8fafc;
  color: #0f172a;
  border-color: #e2e8f0;
}

.preview--dark {
  background: #0f172a;
  color: #e2e8f0;
  border-color: #1e293b;
}
</style>
