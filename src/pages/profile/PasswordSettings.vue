<script setup lang="ts">
import { Lock } from 'lucide-vue-next'
</script>

<template>
  <section class="password-settings" role="region" aria-label="Password settings">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--password" aria-hidden="true">
          <Lock :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">Пароль</h2>
          <p class="card-head-desc">
            Секция подготовки формы установки и смены пароля.
          </p>
        </div>
      </div>

      <div class="card-body">
        Контент формы будет добавлен следующим коммитом.
      </div>
    </div>
  </section>
</template>

<style scoped>
.password-settings {
  padding: 0;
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
}

.card-head-icon--password {
  background: #e0f2fe;
  color: #0369a1;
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
  font-size: 14px;
  color: #475569;
}
</style>
