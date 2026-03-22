<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Mail } from 'lucide-vue-next'

import BaseInput from '../ui/BaseInput.vue'

import { useAuthStore } from '../../store/authFlowStore'
import { sendEmailOtp } from '../../services/authApi'
import { isValidEmail, normalizeEmail } from '../../utils/email'
import type { ApiError } from '../../types/api'

const router = useRouter()
const auth = useAuthStore()

const email = ref(auth.email)
const error = ref('')
const loading = ref(false)

const normalizedEmail = computed(() => normalizeEmail(email.value))
const valid = computed(() => isValidEmail(email.value))

const validate = () => {
  if (!email.value) {
    error.value = ''
    return
  }

  if (!valid.value) {
    error.value = 'Введите корректный email'
    return
  }

  error.value = ''
}

const handleContinue = async () => {

  if (!valid.value || loading.value) return

  loading.value = true
  error.value = ""

  try {

    const normalized = normalizedEmail.value.trim().toLowerCase()

    auth.setEmail(normalized)

    const result = await sendEmailOtp(
        auth.phone,
        normalized
    )

    auth.setOtpChannel("EMAIL")
    auth.setResendAvailableAt(result?.resendAfter ?? 60)

    await router.push({
      name: "otp",
      params: {
        channel: "EMAIL"
      }
    })

  } catch (exception: unknown) {
    const response = (exception as ApiError).response
    const code = response?.data?.code

    if (!response) {
      error.value = "Ошибка сети. Проверьте интернет."
    }

    else if (code === "email_already_used") {
      error.value = "Этот email уже используется"
    }

    else if (code === "invalid_domain") {
      error.value = "Этот домен не поддерживается"
    }

    else if (code === "blocked_domain") {
      error.value = "Регистрация с этого домена запрещена"
    }

    else if (code === "rate_limit") {
      error.value = "Слишком много попыток. Попробуйте позже"
    }

    else if (code === "temporarily_unavailable") {
      error.value = "Сервис временно недоступен"
    }

    else {
      error.value = "Ошибка сервера. Попробуйте позже"
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>

  <div class="auth-card">

    <div class="icon-circle">
      <Mail :size="32" />
    </div>

    <h1>Добро пожаловать!</h1>

    <p class="subtitle">
      Это ваш первый вход. Пожалуйста, укажите ваш Email для получения кодов подтверждения
    </p>

    <div class="form-container">

      <BaseInput
          label="Email адрес"
          v-model="email"
          placeholder="example@mail.com"
          :error="error"
          type="email"
          @blur="validate"
      />

      <button
          class="submit-btn"
          :disabled="!valid || loading"
          @click="handleContinue"
      >
        <span v-if="loading">
          Отправка...
        </span>

        <span v-else>
          Продолжить
        </span>

      </button>

    </div>

    <p class="info-text">
      Email будет использоваться для восстановления доступа и получения важных уведомлений
    </p>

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
  font-weight: 600;
  margin: 0 0 12px;
  color: #0f172a;
}

.subtitle {
  font-size: 18px;
  line-height: 1.5;
  color: #64748b;
  margin: 0 0 32px;
}

.form-container {
  text-align: left;
}

.submit-btn {
  width: 100%;
  height: 56px;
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

.info-text {
  margin-top: 28px;
  font-size: 16px;
  color: #64748b;
  line-height: 1.5;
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

  .info-text {
    font-size: 13px;
  }
}
</style>
