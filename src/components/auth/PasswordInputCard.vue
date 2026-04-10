<script setup lang="ts">
import axios from 'axios'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Eye, EyeOff, Lock } from 'lucide-vue-next'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import BaseInput from '@/components/ui/BaseInput.vue'
import { loginPassword } from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore'
import { useSessionStore } from '@/store/sessionStore'

const MIN_PASSWORD_LENGTH = 8

const router = useRouter()
const auth = useAuthStore()
const session = useSessionStore()

const password = ref('')
const error = ref('')
const showPassword = ref(false)

const inputType = computed(() => showPassword.value ? 'text' : 'password')
const submitting = ref(false)

type PasswordLoginErrorResponse = {
  code?: 'invalid_password' | string
}

const isPasswordLoginError = (
  exception: unknown
): exception is import('axios').AxiosError<PasswordLoginErrorResponse> =>
  axios.isAxiosError<PasswordLoginErrorResponse>(exception)

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

onMounted(() => {
  if (!auth.phone) {
    void router.replace({ name: ROUTE_NAMES.LOGIN_PHONE })
  }
})

const validatePassword = (): boolean => {
  if (!password.value.trim()) {
    error.value = 'Введите пароль'
    return false
  }

  if (password.value.length < MIN_PASSWORD_LENGTH) {
    error.value = `Пароль должен содержать минимум ${MIN_PASSWORD_LENGTH} символов`
    return false
  }

  error.value = ''
  return true
}

const handleSubmit = async () => {
  if (!validatePassword()) return

  submitting.value = true
  error.value = ''

  try {
    await loginPassword(auth.phone, password.value)
    session.setAuthenticated(true)

    await router.replace({ name: ROUTE_NAMES.PROFILE })
  } catch (exception: unknown) {
    if (!isPasswordLoginError(exception)) {
      error.value = 'Ошибка сервера'
      return
    }

    const { response } = exception

    if (!response) {
      error.value = 'Ошибка сети'
      return
    }

    const status = response?.status
    const code = response?.data?.code

    if (code === 'invalid_password') {
      error.value = 'Неверный пароль'
      return
    }

    if (code === 'too_many_attempts' || status === 429) {
      error.value = 'Слишком много попыток'
      return
    }

    error.value = 'Ошибка сервера'
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  if (auth.otpChannel) {
    void router.push({
      name: ROUTE_NAMES.OTP,
      params: { channel: auth.otpChannel }
    })
    return
  }

  void router.push({
    name: auth.phone ? ROUTE_NAMES.LOGIN_METHOD : ROUTE_NAMES.LOGIN_PHONE
  })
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
          :type="inputType"
          placeholder="Введите пароль"
          :error="error"
      >
        <template #suffix>
          <button
              type="button"
              class="toggle-password-btn"
              @click="togglePasswordVisibility"
          >
            <EyeOff v-if="showPassword" :size="20" />
            <Eye v-else :size="20" />
          </button>
        </template>
      </BaseInput>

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

.toggle-password-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: #94a3b8;
  transition: color 0.2s ease;
}

.toggle-password-btn:hover {
  color: #64748b;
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
