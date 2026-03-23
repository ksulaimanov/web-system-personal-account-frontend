<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Mail, Send } from 'lucide-vue-next'

import { useAuthStore } from '../../store/authFlowStore'
import { useSessionStore } from '../../store/sessionStore'
import { sendEmailOtp, sendTelegramOtp, verifyOtp } from '../../services/authApi'
import type { ApiError } from '../../types/api'
import { ROUTE_NAMES } from '../../app/router/routeNames'

const props = defineProps<{
  channel: 'EMAIL' | 'TELEGRAM'
}>()

const router = useRouter()
const auth = useAuthStore()
const session = useSessionStore()
const otp = ref("")
const verifyLoading = ref(false)
const verifyError = ref("")

const secondsLeft = ref(0)
let timerInterval: ReturnType<typeof setInterval> | null = null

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

onMounted(() => startTimer())
onUnmounted(() => { if (timerInterval) clearInterval(timerInterval) })

const timerDisplay = computed(() => {
  const m = Math.floor(secondsLeft.value / 60).toString().padStart(2, '0')
  const s = (secondsLeft.value % 60).toString().padStart(2, '0')
  return `${m}:${s}`
})

const canResend = computed(() => secondsLeft.value === 0)
const isOtpValid = computed(() => otp.value.length === 6)

const resendLoading = ref(false)
const resendError = ref('')

const handleResend = async () => {

  if (!canResend.value || resendLoading.value) return

  resendLoading.value = true
  resendError.value = ''

  try {

    let result

    if (props.channel === "EMAIL") {
      result = await sendEmailOtp(auth.phone, auth.email)
    } else {
      result = await sendTelegramOtp(auth.phone)
    }

    auth.setResendAvailableAt(result.resendAfter)
    startTimer()

  } catch (_exception: unknown) {
    resendError.value = "Ошибка отправки"
  } finally {

    resendLoading.value = false

  }

}

const handleVerify = async () => {
  if (!isOtpValid.value || verifyLoading.value) return

  verifyLoading.value = true
  verifyError.value = ""

  try {
    const result = await verifyOtp(
        auth.phone,
        props.channel,
        otp.value,
        auth.email
    )

    const code = result?.code

    if (result.status === "FAILED") {
      switch (code) {
        case "invalid_otp":
          verifyError.value = "Неверный код"
          break
        case "otp_expired":
          verifyError.value = "Код истёк"
          break
        default:
          verifyError.value = "Ошибка проверки"
      }

      return
    }

    session.setAuthenticated(true)
    await router.push({
      name: ROUTE_NAMES.PROFILE
    })
  } catch (exception: unknown) {
    const code = (exception as ApiError).response?.data?.code

    if (code === "invalid_otp") {
      verifyError.value = "Неверный код"
    } else if (code === "otp_expired") {
      verifyError.value = "Код истёк"
    } else {
      verifyError.value = "Ошибка проверки"
    }
  } finally {
    verifyLoading.value = false
  }
}

const handleBack = async () => {
  auth.clearResendTimer()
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
        />
      </div>

      <p v-if="verifyError" class="resend-error">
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
          :disabled="!isOtpValid || verifyLoading"
        >
          {{ verifyLoading ? "Проверка..." : "Войти" }}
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