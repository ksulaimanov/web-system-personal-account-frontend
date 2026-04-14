<script setup lang="ts">
import axios from 'axios'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Lock, Mail, Send } from 'lucide-vue-next'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import type { AuthApiErrorResponse } from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore'
import { useSessionStore } from '@/store/sessionStore'
import { sendEmailOtp, sendTelegramOtp, verifyOtp } from '@/services/authApi'

const props = defineProps<{
  channel: 'EMAIL' | 'TELEGRAM'
}>()

const LOCAL_OTP_LOCK_AFTER_ATTEMPTS = 4
const LOCAL_OTP_LOCK_SECONDS = 60
const OTP_LENGTH = 6

const router = useRouter()
const auth = useAuthStore()
const session = useSessionStore()
const otp = ref("")
const verifyLoading = ref(false)
const verifyError = ref("")
const invalidOtpAttempts = ref(0)
const verifyLockSecondsLeft = ref(0)

const secondsLeft = ref(0)
let timerInterval: ReturnType<typeof setInterval> | null = null
let verifyLockInterval: ReturnType<typeof setInterval> | null = null

type VerifyOtpErrorResponse = {
  code?: AuthApiErrorResponse['code']
}

const isVerifyOtpError = (
  exception: unknown
): exception is import('axios').AxiosError<VerifyOtpErrorResponse> =>
  axios.isAxiosError<VerifyOtpErrorResponse>(exception)

const resolveVerifyErrorMessage = (code?: string): string => {
  if (code === 'invalid_otp') {
    return 'Неверный код'
  }

  if (code === 'otp_expired') {
    return 'Код истёк'
  }

  if (code === 'too_many_attempts') {
    return 'Слишком много попыток. Попробуйте позже.'
  }

  if (code === 'service_unavailable') {
    return 'Сервис временно недоступен. Попробуйте позже.'
  }

  return 'Ошибка проверки'
}

const backRouteName = computed(() => {
  if (auth.otpEntryRouteName) {
    return auth.otpEntryRouteName
  }

  if (props.channel === 'EMAIL' && !auth.email) {
    return ROUTE_NAMES.EMAIL_INPUT
  }

  return ROUTE_NAMES.LOGIN_PHONE
})

const formatSeconds = (seconds: number): string => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

const startTimer = () => {
  if (timerInterval) clearInterval(timerInterval)
  const until = auth.resendAvailableAt
  if (!until) return

  const tick = () => {
    const diff = Math.ceil((until - Date.now()) / 1000)
    secondsLeft.value = diff > 0 ? diff : 0
    if (secondsLeft.value === 0 && timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  }
  tick()
  timerInterval = setInterval(tick, 1000)
}

onMounted(() => {
  if (!auth.phone) {
    void router.push({ name: ROUTE_NAMES.LOGIN_PHONE })
    return
  }

  startTimer()
})
onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval)
  if (verifyLockInterval) clearInterval(verifyLockInterval)
})

const timerDisplay = computed(() => formatSeconds(secondsLeft.value))

const canResend = computed(() => secondsLeft.value === 0)
const isOtpValid = computed(() => otp.value.length === OTP_LENGTH)
const isVerifyLocked = computed(() => verifyLockSecondsLeft.value > 0)
const verifyLockDisplay = computed(() => formatSeconds(verifyLockSecondsLeft.value))
const showPasswordAlternative = computed(() =>
  props.channel === 'EMAIL' && auth.hasPassword
)
const showAlternativeMethodsButton = computed(() => props.channel === 'TELEGRAM')

const resendLoading = ref(false)
const resendError = ref('')

const resolveResendErrorMessage = (code?: string): string => {
  if (code === 'email_required') {
    return 'Сначала укажите email'
  }

  if (code === 'email_already_used') {
    return 'Этот email уже используется'
  }

  if (code === 'telegram_not_linked') {
    return 'Telegram не привязан'
  }

  if (code === 'too_many_attempts') {
    return 'Слишком много попыток. Попробуйте позже.'
  }

  if (code === 'service_unavailable') {
    return 'Сервис временно недоступен. Попробуйте позже.'
  }

  if (code === 'validation_error' || code === 'bad_request') {
    return 'Не удалось отправить код'
  }

  return 'Ошибка отправки'
}

const handleResend = async () => {
  if (!canResend.value || resendLoading.value) return

  if (props.channel === 'EMAIL' && !auth.email) {
    auth.setEmailRequired(true)
    auth.clearOtpState()
    await router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
    return
  }

  resendLoading.value = true
  resendError.value = ''

  try {
    let result

    if (props.channel === "EMAIL") {
      result = await sendEmailOtp(auth.phone, auth.email)
    } else {
      result = await sendTelegramOtp(auth.phone)
    }

    auth.setResendAvailableAt(result.resendAfter ?? 60)
    invalidOtpAttempts.value = 0
    verifyError.value = ''
    verifyLockSecondsLeft.value = 0
    if (verifyLockInterval) {
      clearInterval(verifyLockInterval)
      verifyLockInterval = null
    }
    startTimer()
  } catch (exception: unknown) {
    if (!isVerifyOtpError(exception)) {
      resendError.value = 'Ошибка отправки'
      return
    }

    if (!exception.response) {
      resendError.value = 'Ошибка сети. Проверьте интернет.'
      return
    }

    resendError.value = resolveResendErrorMessage(exception.response.data?.code)
  } finally {
    resendLoading.value = false
  }
}

function handleOtpKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return
  }

  const allowedControlKeys = new Set([
    'Backspace',
    'Delete',
    'Tab',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
    'Enter',
  ])

  if (allowedControlKeys.has(event.key)) {
    return
  }

  if (!/^\d$/.test(event.key)) {
    event.preventDefault()
  }
}

function handleOtpBeforeInput(event: InputEvent): void {
  if (!event.inputType.startsWith('insert')) {
    return
  }

  if (event.data && /\D/.test(event.data)) {
    event.preventDefault()
  }
}

function handleOtpPaste(event: ClipboardEvent): void {
  event.preventDefault()
  const rawValue = event.clipboardData?.getData('text') ?? ''
  otp.value = rawValue.replace(/\D/g, '').slice(0, OTP_LENGTH)
}

function handleOtpDrop(event: DragEvent): void {
  event.preventDefault()
}

const startVerifyLock = (seconds = LOCAL_OTP_LOCK_SECONDS) => {
  if (verifyLockInterval) clearInterval(verifyLockInterval)

  const until = Date.now() + seconds * 1000

  const tick = () => {
    const diff = Math.ceil((until - Date.now()) / 1000)
    verifyLockSecondsLeft.value = diff > 0 ? diff : 0

    if (verifyLockSecondsLeft.value === 0 && verifyLockInterval) {
      clearInterval(verifyLockInterval)
      verifyLockInterval = null
    }
  }

  tick()
  verifyLockInterval = setInterval(tick, 1000)
}

const registerInvalidOtpAttempt = () => {
  invalidOtpAttempts.value += 1

  if (invalidOtpAttempts.value < LOCAL_OTP_LOCK_AFTER_ATTEMPTS) {
    return
  }

  invalidOtpAttempts.value = 0
  verifyError.value = ''
  startVerifyLock()
}

const handleVerify = async () => {
  if (!isOtpValid.value || verifyLoading.value || isVerifyLocked.value) return

  verifyLoading.value = true
  verifyError.value = ""

  try {
    const result = await verifyOtp(
        auth.phone,
        props.channel,
        otp.value,
        auth.email
    )

    if (result.status !== 'SUCCESS') {
      verifyError.value = 'Ошибка проверки'
      return
    }

    auth.clearOtpState()
    session.setAuthenticated(true)
    await router.replace({
      name: ROUTE_NAMES.PROFILE
    })
  } catch (exception: unknown) {
    if (!isVerifyOtpError(exception)) {
      verifyError.value = 'Ошибка проверки'
      return
    }

    if (!exception.response) {
      verifyError.value = 'Ошибка сети. Проверьте интернет.'
      return
    }

    const code = exception.response.data?.code

    if (code === 'invalid_otp') {
      registerInvalidOtpAttempt()

      if (isVerifyLocked.value) {
        return
      }
    }

    verifyError.value = resolveVerifyErrorMessage(code)
  } finally {
    verifyLoading.value = false
  }
}

const handleBack = async () => {
  if (backRouteName.value === ROUTE_NAMES.EMAIL_INPUT) {
    auth.setEmailRequired(true)
  }

  auth.clearOtpState()
  await router.push({ name: backRouteName.value })
}

const handlePasswordLogin = async () => {
  await router.push({ name: ROUTE_NAMES.PASSWORD })
}

const handleAlternativeMethods = async () => {
  auth.clearOtpState()
  await router.push({ name: ROUTE_NAMES.LOGIN_METHOD })
}

const title = computed(() =>
    props.channel === "TELEGRAM"
        ? "Код отправлен в Telegram"
        : "Код отправлен на Email"
)

const description = computed(() =>
    props.channel === "TELEGRAM"
        ? "Проверьте сообщения в Telegram боте"
        : "Проверьте почту и введите код подтверждения"
)

watch(otp, (value) => {
  const sanitized = value.replace(/\D/g, '').slice(0, OTP_LENGTH)
  if (sanitized !== value) {
    otp.value = sanitized
  }
})
</script>

<template>
  <div class="auth-card">

    <div class="icon-circle">
      <Send v-if="props.channel === 'TELEGRAM'" :size="32" />
      <Mail v-else :size="32" />
    </div>

    <h1>{{ title }}</h1>
    <p class="subtitle">{{ description }}</p>

    <form class="form-container" @submit.prevent="handleVerify">

      <label class="input-label">Код подтверждения</label>

      <div class="input-container">
        <input
          v-model="otp"
          class="base-input"
          type="text"
          placeholder="000000"
          maxlength="6"
          inputmode="numeric"
          autocomplete="one-time-code"
          @keydown="handleOtpKeydown"
          @beforeinput="handleOtpBeforeInput"
          @paste="handleOtpPaste"
          @drop="handleOtpDrop"
        />
      </div>

      <p v-if="isVerifyLocked" class="resend-error">
        Слишком много неверных попыток. {{ verifyLockDisplay }}
      </p>

      <p v-else-if="verifyError" class="resend-error">
        {{ verifyError }}
      </p>

      <p v-if="resendError" class="resend-error">
        {{ resendError }}
      </p>

      <div class="resend-row">
        <span v-if="!canResend" class="resend-timer">
          Повторная отправка через {{ timerDisplay }}
        </span>
        <button
            v-else
            type="button"
            class="resend-btn"
            :disabled="resendLoading"
            @click="handleResend"
        >
          {{ resendLoading ? 'Отправка...' : 'Отправить код повторно' }}
        </button>
      </div>

      <button
          type="submit"
          class="submit-btn"
          :disabled="!isOtpValid || verifyLoading || isVerifyLocked"
        >
          {{
            verifyLoading
              ? "Проверка..."
              : isVerifyLocked
                ? `Подождите ${verifyLockDisplay}`
                : "Войти"
          }}
        </button>

      <button
          v-if="showPasswordAlternative"
          type="button"
          class="password-link"
          @click="handlePasswordLogin"
      >
        <Lock :size="18" />
        Войти по паролю
      </button>

      <button
          v-if="showAlternativeMethodsButton"
          type="button"
          class="password-link"
          @click="handleAlternativeMethods"
      >
        Войти другим способом
      </button>

    </form>

    <button class="back-link" @click="handleBack">Назад</button>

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

.form-container { text-align: left; }

.input-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.input-container {
  display: flex;
  align-items: center;
  min-height: 56px;
  padding: 0 16px;
  border: 1.5px solid #2563eb;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.base-input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 18px;
  font-weight: 500;
  color: #0f172a;
  letter-spacing: 4px;
}

.base-input::placeholder {
  color: #94a3b8;
  letter-spacing: 2px;
}

.resend-row {
  margin-top: 12px;
  min-height: 24px;
  text-align: center;
}

.resend-timer {
  font-size: 15px;
  color: #64748b;
}

.resend-btn {
  background: none;
  border: none;
  color: #2563eb;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  padding: 15px 0 10px 0;
}

.resend-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.resend-error {
  margin-top: 8px;
  font-size: 13px;
  color: #ef4444;
}

.submit-btn {
  width: 100%;
  height: 60px;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  margin-top: 20px;
  cursor: pointer;
}

.submit-btn:hover {
  background-color: #114ed1;
}

.submit-btn:disabled {
  background: #d9dee7;
  color: #6b7280;
  cursor: not-allowed;
}

.password-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-top: 12px;
  padding: 12px 16px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 12px;
  color: #1d4ed8;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.password-link:hover {
  background: #dbeafe;
  border-color: #93c5fd;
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
}

@media (max-width: 640px) {
  .auth-card { padding: 28px 20px 24px; border-radius: 20px; }
  h1 { font-size: 22px; }
}
</style>
