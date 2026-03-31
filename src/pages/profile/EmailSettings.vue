<script setup lang="ts">
import { Mail } from 'lucide-vue-next'
</script>

<template>
  <section class="email-settings" role="region" aria-label="Email settings">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--email" aria-hidden="true">
          <Mail :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">Email</h2>
          <p class="card-head-desc">
            Секция подготовки сценария смены email с подтверждением OTP.
          </p>
        </div>
      </div>

      <div class="card-body">
        Контент пошаговой формы будет добавлен следующим коммитом.
      </div>
    </div>
  </section>
</template>

<style scoped>
.email-settings {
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

.card-head-icon--email {
  background: #dcfce7;
  color: #166534;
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
