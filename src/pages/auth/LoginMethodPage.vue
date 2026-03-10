<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const normalizedPhone = computed(() => String(route.query.phone ?? ''))
const displayPhone = computed(() => String(route.query.display ?? ''))

const goToEmail = () => {
  auth.setEmailRequired(true)
  router.push({ name: 'email-input' })
}

const goBack = () => {
  router.push({ name: 'login-phone' })
}

// const handleContinue = () => {
//   const methodSelected = 'email'
//
//   if (methodSelected === 'email') {
//     auth.setEmailRequired(true)
//   }
//
//   router.push({ name: 'email-input' })
// }
</script>

<template>
  <main class="method-page">
    <div class="method-card">
      <h1>Следующий шаг авторизации</h1>
      <p class="description">Заглушка для проверки WSPA-49</p>

      <div class="data-block">
        <p><strong>normalizedPhone:</strong> {{ normalizedPhone }}</p>
        <p><strong>displayPhone:</strong> {{ displayPhone }}</p>
      </div>

      <button class="continue-btn" @click="goToEmail">
        Продолжить с email
      </button>

      <button class="back-btn" @click="goBack">Назад</button>
    </div>
  </main>
</template>

<style scoped>
.method-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #eef4ff;
}

.method-card {
  width: 100%;
  max-width: 520px;
  background: white;
  border-radius: 20px;
  padding: 32px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
}

.description {
  margin-top: 8px;
  color: #64748b;
}

.data-block {
  margin-top: 20px;
  padding: 16px;
  border-radius: 12px;
  background: #f8fafc;
}

.data-block p + p {
  margin-top: 10px;
}

.back-btn {
  margin-top: 20px;
  padding: 12px 18px;
  border: none;
  border-radius: 12px;
  background: #2563eb;
  color: white;
  cursor: pointer;
}
</style>