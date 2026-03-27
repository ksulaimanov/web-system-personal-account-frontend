<script setup lang="ts">
import { Palette } from 'lucide-vue-next'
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
          <h2 class="card-head-title">Тема оформления</h2>
          <p class="card-head-desc">Выберите светлую или тёмную тему</p>
        </div>
      </div>

      <div class="row">
        <p class="row-title">Светлая / Тёмная</p>
        <label class="switch" aria-label="Переключить тему">
          <input v-model="theme" type="checkbox" true-value="dark" false-value="light" />
          <span class="slider" />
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

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.row-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}

.current-theme {
  margin: 0 0 12px;
  font-size: 15px;
  color: #334155;
}

.switch {
  position: relative;
  width: 50px;
  height: 28px;
  flex-shrink: 0;
}

.switch input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.slider {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #cbd5e1;
  transition: background 0.2s ease;
}

.slider::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s ease;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.2);
}

.switch input:checked + .slider {
  background: #2563eb;
}

.switch input:checked + .slider::before {
  transform: translateX(22px);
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
