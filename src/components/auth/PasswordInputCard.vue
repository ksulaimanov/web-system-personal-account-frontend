<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Lock } from 'lucide-vue-next'
import BaseInput from '../ui/BaseInput.vue'
import { loginPassword } from "../../services/authApi"
import { useAuthStore } from "../../store/authFlowStore"
import { useSessionStore } from "../../store/sessionStore"

const router = useRouter()
const auth = useAuthStore()
const session = useSessionStore()

const password = ref('')
const error = ref('')
const submitting = ref(false)

const handleSubmit = async () => {
  if (!password.value.trim()) {
    error.value = "Введите пароль"
    return
  }

  submitting.value = true
  error.value = ''

  try {
    const result = await loginPassword(auth.phone, password.value)

    localStorage.setItem("session", result.accessToken)
    session.setAuthenticated(true)

    await router.push({ name: "profile" })
  } catch (exception: unknown) {
    const response = (exception as {
      response?: {
        status?: number
        data?: { code?: string }
      }
    }).response

    const status = response?.status
    const code = response?.data?.code

    if (code === "invalid_password") {
      error.value = "Неверный пароль"
      return
    }

    if (status === 429) {
      error.value = "Слишком много попыток"
      return
    }

    if (!response) {
      error.value = "Ошибка сети"
      return
    }

    error.value = "Ошибка сервера"
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}
</script>

<template>
  <div class="auth-card">
    <div class="icon-circle">
      <Lock :size="32" />
    </div>

    <h1>Введите пароль</h1>
    <p class="subtitle">Введите пароль от личного кабинета</p>

    <form class="form-container" @submit.prevent="handleSubmit">
      <BaseInput
          label="Пароль"
          v-model="password"
          type="password"
          placeholder="Введите пароль"
          :error="error"
      />

      <button
          type="submit"
          class="submit-btn"
          :disabled="submitting || !password.trim()"
      >
        {{ submitting ? 'Вход...' : 'Войти' }}
      </button>

      <button type="button" class="back-link" @click="goBack">
        Назад
      </button>
    </form>
  </div>
</template>

<style scoped>
.auth-card {
  background: #ffffff;
  padding: 36px 40px 32px;
  border-radius: 24px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  text-align: center;
}

.icon-circle {
  width: 70px;
  height: 70px;
  background: #dbeafe;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  color: #2563eb;
}

h1 {
  font-size: 28px;
  line-height: 1.2;
  font-weight: 700;
  margin: 0 0 12px;
  color: #0f172a;
}

.subtitle {
  font-size: 16px;
  line-height: 1.5;
  color: #64748b;
  margin: 0 0 32px;
}

.form-container {
  text-align: left;
}

.prefix {
  font-weight: 500;
  margin-right: 8px;
  color: #64748b;
  white-space: nowrap;
  font-size: 16px;
}

.submit-btn {
  width: 100%;
  height: 60px;
  background: #2563eb;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  margin-top: 24px;
  cursor: pointer;
  transition: background-color 0.2s ease, opacity 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.submit-btn:disabled {
  background: #d9dee7;
  color: #6b7280;
  cursor: not-allowed;
}

.test-numbers-btn {
  background: none;
  border: none;
  color: #2563eb;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 28px auto 0;
  cursor: pointer;
  font-size: 15px;
}

.test-numbers-box {
  margin-top: 12px;
  padding: 12px;
  background: #eff6ff;
  border-radius: 12px;
  color: #1e3a8a;
  font-size: 14px;
}

.test-numbers-box p + p {
  margin-top: 6px;
}

.back-link {
  display: block;
  width: 100%;
  margin-top: 16px;
  padding: 14px 16px;
  background-color: #ffffff;
  border: none;
  border-radius: 10px;
  color: #64748b;
  font-size: 16px;
  font-weight: 500;
  text-align: center;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.back-link:hover {
  background-color: #e2e8f0;
}

.support-text a {
  font-weight: 500;
}

@media (max-width: 640px) {
  .auth-card {
    max-width: 100%;
    padding: 28px 20px 24px;
    border-radius: 20px;
  }

  .icon-circle {
    width: 72px;
    height: 72px;
    margin-bottom: 20px;
  }

  h1 {
    font-size: 24px;
  }

  .subtitle {
    font-size: 15px;
    margin-bottom: 28px;
  }

  .support-text,
  .test-numbers-btn {
    font-size: 14px;
  }
}
</style>