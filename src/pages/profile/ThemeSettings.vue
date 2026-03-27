<script setup lang="ts">
import { computed, ref } from 'vue'

type ThemeMode = 'light' | 'dark'

const theme = ref<ThemeMode>('light')
const themeLabel = computed(() => (theme.value === 'light' ? 'Светлая' : 'Тёмная'))
</script>

<template>
  <section class="theme-settings" role="tabpanel" aria-label="Настройки темы">
    <h2 class="title">Настройки темы</h2>
    <p class="subtitle">Управление темой интерфейса</p>

    <div class="card">
      <p class="current-theme">
        Текущая тема: <strong>{{ themeLabel }}</strong>
      </p>
      <p class="hint">
      </p>
    </div>
  </section>
</template>

<style scoped>
.theme-settings {
  padding: 24px 0 40px;
}

.title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
}

.subtitle {
  margin: 8px 0 20px;
  font-size: 14px;
  color: #64748b;
}

.card {
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 16px;
  padding: 18px;
}

.current-theme {
  margin: 0 0 10px;
  font-size: 15px;
  color: #334155;
}

.hint {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}
</style>
