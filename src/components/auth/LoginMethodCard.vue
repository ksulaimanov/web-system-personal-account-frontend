<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Mail, Lock, Send } from 'lucide-vue-next'
import axios, { type AxiosError } from 'axios'

import { useAuthStore } from '../../store/authFlowStore'
import { getLoginMethods, sendTelegramOtp, sendEmailOtp } from '../../services/authApi'
import { ROUTE_NAMES } from '../../app/router/routeNames'

const authStore = useAuthStore()
const router = useRouter()

const loadingMethods = ref(false)
const loadingOtp = ref(false)
const activeMethod = ref<'EMAIL' | 'TELEGRAM' | null>(null)
const errorMessage = ref('')
const showTelegramLink = ref(false)

const showTelegram = computed(() => authStore.telegramSubscribed)
const showPassword = computed(() => authStore.hasPassword)

type AuthApiErrorReason =
    | 'EMAIL_ALREADY_USED'
    | 'EMAIL_REQUIRED'
    | 'TELEGRAM_IS_NOT_LINKED'

type AuthApiErrorCode =
    | 'delivery_failed'
    | 'temporarily_unavailable'
    | 'rate_limited'

type AuthApiErrorResponse = {
  reason?: AuthApiErrorReason
  code?: AuthApiErrorCode
}

type AuthApiError = AxiosError<AuthApiErrorResponse>

const isAuthApiError = (error: unknown): error is AuthApiError =>
    axios.isAxiosError<AuthApiErrorResponse>(error)

const DEFAULT_SERVER_ERROR = 'Ошибка сервера. Попробуйте позже.'
const NETWORK_ERROR = 'Ошибка сети. Проверьте интернет и попробуйте снова.'

onMounted(async () => {
  const phone = authStore.phone

  if (!phone) {
    await router.push({ name: ROUTE_NAMES.LOGIN_PHONE })
    return
  }

  loadingMethods.value = true
  errorMessage.value = ''

  try {
    const methods = await getLoginMethods(phone)

    authStore.setLoginMethods({
      telegramSubscribed: methods.telegramSubscribed,
      hasPassword: methods.hasPassword,
    })

    const onlyEmail = !methods.telegramSubscribed && !methods.hasPassword

    if (onlyEmail) {
      if (!authStore.email) {
        authStore.setEmailRequired(true)
        await router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
        return
      }

      await sendEmailOtpAndNavigate()
    }
  } catch {
    errorMessage.value = 'Не удалось загрузить способы входа. Попробуйте снова.'
  } finally {
    loadingMethods.value = false
  }
})

const sendEmailOtpAndNavigate = async () => {
  if (!authStore.email) {
    authStore.setEmailRequired(true)
    await router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
    return
  }

  try {
    const result = await sendEmailOtp(authStore.phone, authStore.email)

    authStore.setOtpChannel('EMAIL')
    authStore.setResendAvailableAt(result.resendAfter)

    await router.push({
      name: ROUTE_NAMES.OTP,
      params: { channel: 'EMAIL' },
    })
  } catch (error: unknown) {
    handleOtpError(error)
  }
}

const handleEmailOtp = async () => {
  if (loadingOtp.value) return

  if (!authStore.email) {
    authStore.setEmailRequired(true)
    await router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
    return
  }

  activeMethod.value = 'EMAIL'
  loadingOtp.value = true
  errorMessage.value = ''

  try {
    const result = await sendEmailOtp(authStore.phone, authStore.email)

    authStore.setOtpChannel('EMAIL')
    authStore.setResendAvailableAt(result.resendAfter)

    await router.push({
      name: ROUTE_NAMES.OTP,
      params: { channel: 'EMAIL' },
    })
  } catch (error: unknown) {
    if (isAuthApiError(error)) {
      const reason = error.response?.data?.reason

      if (reason === 'EMAIL_ALREADY_USED') {
        errorMessage.value = 'Этот email уже используется'
        return
      }

      if (reason === 'EMAIL_REQUIRED') {
        authStore.setEmailRequired(true)
        await router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
        return
      }
    }

    handleOtpError(error)
  } finally {
    loadingOtp.value = false
    activeMethod.value = null
  }
}

const handleTelegramOtp = async () => {
  if (loadingOtp.value) return

  activeMethod.value = 'TELEGRAM'
  loadingOtp.value = true
  errorMessage.value = ''
  showTelegramLink.value = false

  try {
    const result = await sendTelegramOtp(authStore.phone)

    authStore.setOtpChannel('TELEGRAM')
    authStore.setResendAvailableAt(result.resendAfter)

    await router.push({
      name: ROUTE_NAMES.OTP,
      params: { channel: 'TELEGRAM' },
    })
  } catch (error: unknown) {
    if (isAuthApiError(error)) {
      const reason = error.response?.data?.reason

      if (reason === 'TELEGRAM_IS_NOT_LINKED') {
        showTelegramLink.value = true
        return
      }
    }

    handleOtpError(error)
  } finally {
    loadingOtp.value = false
    activeMethod.value = null
  }
}

const handlePassword = async () => {
  await router.push({ name: ROUTE_NAMES.PASSWORD })
}

const handleBack = async () => {
  await router.push({ name: ROUTE_NAMES.LOGIN_PHONE })
}

const handleOtpError = (error: unknown) => {
  if (!isAuthApiError(error)) {
    errorMessage.value = DEFAULT_SERVER_ERROR
    return
  }

  if (!error.response) {
    errorMessage.value = NETWORK_ERROR
    return
  }

  const code = error.response.data?.code

  if (code === 'delivery_failed') {
    errorMessage.value = 'Не удалось доставить код. Проверьте канал или попробуйте позже.'
    return
  }

  if (code === 'temporarily_unavailable') {
    errorMessage.value = 'Сервис временно недоступен. Попробуйте позже.'
    return
  }

  if (code === 'rate_limited') {
    errorMessage.value = 'Слишком много попыток. Подождите и попробуйте снова.'
    return
  }

  errorMessage.value = DEFAULT_SERVER_ERROR
}
</script>

<template>
  <div class="auth-card">
    <div v-if="loadingMethods" class="methods-loader">
      <div class="spinner"></div>
    </div>

    <template v-else>
      <h1>Выберите способ входа</h1>
      <p class="subtitle">Как вы хотите войти в систему?</p>

      <div v-if="errorMessage" class="error-banner">{{ errorMessage }}</div>

      <div v-if="showTelegramLink" class="telegram-link-box">
        <p class="telegram-text">
          Ваш Telegram ещё не привязан.
        </p>

        <a
            href="https://t.me/wspa_otp_bot?start=link"
            target="_blank"
            rel="noopener noreferrer"
            class="telegram-btn"
        >
          Привязать Telegram
        </a>

        <button
            class="retry-btn"
            type="button"
            @click="handleTelegramOtp"
        >
          Я зарегистрировался — получить код
        </button>
      </div>

      <div v-if="!showTelegramLink" class="methods-list">
        <button
            class="method-btn"
            type="button"
            :disabled="loadingOtp"
            @click="handleEmailOtp"
        >
          <div class="method-icon method-icon--blue">
            <span v-if="activeMethod === 'EMAIL'" class="btn-spinner"></span>
            <Mail v-else :size="24" />
          </div>

          <div class="method-text">
            <span class="method-title">OTP код на Email</span>
            <span class="method-desc">
              {{ authStore.email ? 'Получите код на почту' : 'Укажите email для получения кода' }}
            </span>
          </div>
        </button>

        <button
            v-if="showTelegram"
            class="method-btn"
            type="button"
            :disabled="loadingOtp"
            @click="handleTelegramOtp"
        >
          <div class="method-icon method-icon--blue">
            <span v-if="activeMethod === 'TELEGRAM'" class="btn-spinner"></span>
            <Send v-else :size="24" />
          </div>

          <div class="method-text">
            <span class="method-title">Получить код в Telegram</span>
            <span class="method-desc">Код придёт в Telegram-бот</span>
          </div>
        </button>

        <button
            v-if="showPassword"
            class="method-btn"
            type="button"
            :disabled="loadingOtp"
            @click="handlePassword"
        >
          <div class="method-icon method-icon--green">
            <Lock :size="24" />
          </div>

          <div class="method-text">
            <span class="method-title">Вход по паролю</span>
            <span class="method-desc">Используйте установленный пароль</span>
          </div>
        </button>
      </div>

      <button class="back-link" type="button" @click="handleBack">
        Назад
      </button>
    </template>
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
  min-height: 300px;
}

h1 {
  font-size: 26px;
  font-weight: 600;
  color: #0f172a;
  margin: 0 0 10px;
}

.subtitle {
  font-size: 18px;
  color: #64748b;
  margin: 0 0 28px;
}

.methods-loader {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #dbeafe;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.error-banner {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
  margin-bottom: 20px;
  text-align: left;
}

.methods-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.method-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 16px 20px;
  background: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
  text-align: left;
}

.method-btn:hover:not(:disabled) {
  border-color: #93c5fd;
  box-shadow: 0 2px 10px rgba(37, 99, 235, 0.08);
  background: #f8faff;
}

.method-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.method-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.method-icon--blue {
  background: #dbeafe;
  color: #2563eb;
}

.method-icon--green {
  background: #dcfce7;
  color: #16a34a;
}

.method-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.method-title {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
}

.method-desc {
  font-size: 13px;
  color: #64748b;
}

.btn-spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #bfdbfe;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.back-link {
  display: block;
  width: 100%;
  margin-top: 16px;
  padding: 14px 16px;
  background-color: #ffffff;
  border: none;
  border-radius: 10px;
  color: #333436;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.back-link:hover {
  background-color: #e2e8f0;
  color: #0f172a;
}

.telegram-link-box {
  margin-bottom: 20px;
  padding: 16px;
  border-radius: 12px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  text-align: left;
}

.telegram-text {
  font-size: 14px;
  color: #2563eb;
  display: block;
  text-align: center;
  margin-bottom: 12px;
}

.telegram-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 16px 20px;
  background: #2563eb;
  color: #ffffff;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.1s;
  justify-content: center;
  text-decoration: none;
}

.retry-btn {
  display: block;
  margin: 12px auto 0;
  background: none;
  border: none;
  color: #2563eb;
  cursor: pointer;
  font-size: 14px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 640px) {
  .auth-card {
    padding: 28px 20px 24px;
    border-radius: 20px;
  }

  h1 {
    font-size: 22px;
  }
}
</style>