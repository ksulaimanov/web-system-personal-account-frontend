<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Mail, Lock, Send } from 'lucide-vue-next'
import { useAuthStore } from '../../store/authFlowStore'
import { sendTelegramOtp, sendEmailOtp } from '../../services/authApi'

const auth   = useAuthStore()
const router = useRouter()

const loadingOtp      = ref(false)
const activeMethod    = ref<'EMAIL' | 'TELEGRAM' | null>(null)
const error           = ref('')
const showTelegramLink = ref()

const showTelegram = computed(() => auth.telegramSubscribed)
const showPassword = computed(() => auth.hasPassword)

onMounted(() => {
  if (!auth.phone) {
    router.replace({ name: 'login-phone' })
    return
  }

})

async function sendEmailOtpAndGo() {
  if (!auth.email) {
    auth.setEmailRequired(true)
    router.push({ name: 'email-input' })
    return
  }
  try {
    const result = await sendEmailOtp(auth.phone, auth.email)
    auth.setOtpChannel('EMAIL')
    auth.setResendAvailableAt(result.resendAfter)
    router.push({ name: 'otp', params: { channel: 'EMAIL' } })
  } catch (e: unknown) {
    handleOtpError(e)
  }
}

async function handleEmailOtp() {
  if (loadingOtp.value) return

  if (!auth.email) {
    auth.setEmailRequired(true)
    router.push({ name: 'email-input' })
    return
  }

  activeMethod.value  = 'EMAIL'
  loadingOtp.value    = true
  error.value         = ''

  try {
    const result = await sendEmailOtp(auth.phone, auth.email)
    auth.setOtpChannel('EMAIL')
    auth.setResendAvailableAt(result.resendAfter)
    router.push({ name: 'otp', params: { channel: 'EMAIL' } })
  } catch (e: unknown) {
    const code = (e as { response?: { data?: { code?: string } } }).response?.data?.code
    if (code === 'email_already_used') { error.value = 'Этот email уже используется'; return }
    if (code === 'email_required')     { auth.setEmailRequired(true); router.push({ name: 'email-input' }); return }
    handleOtpError(e)
  } finally {
    loadingOtp.value  = false
    activeMethod.value = null
  }
}

async function handleTelegramOtp() {
  if (loadingOtp.value) return

  activeMethod.value  = 'TELEGRAM'
  loadingOtp.value    = true
  error.value         = ''

  try {
    const result = await sendTelegramOtp(auth.phone)
    auth.setOtpChannel('TELEGRAM')
    auth.setResendAvailableAt(result.resendAfter)
    router.push({ name: 'otp', params: { channel: 'TELEGRAM' } })
  } catch (e: unknown) {
    const data = (e as { response?: { data?: any } }).response?.data
    if (data?.code === 'telegram_not_linked') {
      showTelegramLink.value = true
      return
    }
    handleOtpError(e)
  } finally {
    loadingOtp.value  = false
    activeMethod.value = null
  }
}

function handlePassword() {
  router.push({ name: 'password' })
}

function handleBack() {
  router.replace({ name: 'login-phone' })
}

function handleOtpError(e: unknown) {
  const code = (e as { response?: { data?: { code?: string } } }).response?.data?.code
  if (code === 'delivery_failed')         error.value = 'Не удалось доставить код. Попробуйте позже.'
  else if (code === 'temporarily_unavailable') error.value = 'Сервис временно недоступен.'
  else if (code === 'rate_limited')       error.value = 'Слишком много попыток. Подождите.'
  else if (!(e as { response?: unknown }).response) error.value = 'Ошибка сети. Проверьте интернет.'
  else error.value = 'Ошибка сервера. Попробуйте позже.'
}
</script>

<template>
  <div class="auth-card">

    <h1>Выберите способ входа</h1>
    <p class="subtitle">Как вы хотите войти в систему?</p>

      <div v-if="error" class="error-banner">{{ error }}</div>

      <div v-if="showTelegramLink" class="telegram-link-box">
        <p class="telegram-text">Ваш Telegram ещё не привязан.</p>
        <a href="https://t.me/wspa_otp_bot?start=link" target="_blank" class="telegram-btn">
          Привязать Telegram
        </a>
        <button class="retry-btn" @click="handleTelegramOtp">
          Я зарегистрировался — получить код
        </button>
      </div>

      <div v-if="!showTelegramLink" class="methods-list">

        <button class="method-btn" :disabled="loadingOtp" @click="handleEmailOtp">
          <div class="method-icon method-icon--blue">
            <span v-if="activeMethod === 'EMAIL'" class="btn-spinner" />
            <Mail v-else :size="24" />
          </div>
          <div class="method-text">
            <span class="method-title">OTP код на Email</span>
            <span class="method-desc">
              {{ auth.email ? 'Получите код на почту' : 'Укажите email для получения кода' }}
            </span>
          </div>
        </button>

        <button
          v-if="showTelegram"
          class="method-btn"
          :disabled="loadingOtp"
          @click="handleTelegramOtp"
        >
          <div class="method-icon method-icon--blue">
            <span v-if="activeMethod === 'TELEGRAM'" class="btn-spinner" />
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

.back-link:hover { color: #0f172a; }

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .auth-card { padding: 28px 20px 24px; border-radius: 20px; }
  h1 { font-size: 22px; }
}
</style>