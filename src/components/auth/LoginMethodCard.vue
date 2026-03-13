<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Mail, Lock, Send } from 'lucide-vue-next'
import { useAuthStore } from '../../store/auth'
import { getLoginMethods, sendOtp } from '../../services/authApi'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const loadingMethods = ref(false)
const loadingOtp = ref(false)
const activeMethod = ref<'email' | 'telegram' | null>(null)
const error = ref('')

const showTelegram = computed(() => auth.telegramSubscribed)
const showPassword = computed(() => auth.hasPassword)

onMounted(async () => {

  const phone = String(route.query.phone ?? auth.phone)
  if (phone) auth.setPhone(phone)
  loadingMethods.value = true
  error.value = ''

  try {
    const methods = await getLoginMethods(phone)
    auth.setLoginMethods({
      telegramSubscribed: methods.telegramSubscribed,
      hasPassword: methods.hasPassword,
    })

    const onlyEmail = !methods.telegramSubscribed && !methods.hasPassword
    if (onlyEmail) {
      await sendEmailOtpAndNavigate(phone)
      return
    }
  } catch (e: any) {
    error.value = 'Не удалось загрузить способы входа. Попробуйте снова.'
  } finally {
    loadingMethods.value = false
  }
})

const sendEmailOtpAndNavigate = async (phone: string) => {
  try {
    const result = await sendOtp(phone, 'email')
    auth.setOtpChannel('email')
    auth.setResendAvailableAt(result.resendAfter)
    await router.push({ name: 'otp-email' })
  } catch (e: any) {
    loadingMethods.value = false
    handleOtpError(e)
  }
}

const handleEmailOtp = async () => {
  if (loadingOtp.value) return
  activeMethod.value = 'email'
  loadingOtp.value = true
  error.value = ''
  try {
    const result = await sendOtp(auth.phone, 'email')
    auth.setOtpChannel('email')
    auth.setResendAvailableAt(result.resendAfter)
    await router.push({ name: 'otp-email' })
  } catch (e: any) {
    handleOtpError(e)
  } finally {
    loadingOtp.value = false
    activeMethod.value = null
  }
}

const handleTelegramOtp = async () => {
  if (loadingOtp.value) return
  activeMethod.value = 'telegram'
  loadingOtp.value = true
  error.value = ''
  try {
    const result = await sendOtp(auth.phone, 'telegram')
    auth.setOtpChannel('telegram')
    auth.setResendAvailableAt(result.resendAfter)
    await router.push({ name: 'otp-telegram' })
  } catch (e: any) {
    handleOtpError(e)
  } finally {
    loadingOtp.value = false
    activeMethod.value = null
  }
}

const handlePassword = () => {
  router.push({ name: 'login-password' })
}

const handleBack = () => {
  router.push({ name: 'login-phone' })
}

const handleOtpError = (e: any) => {
  const code = e.response?.data?.code
  if (code === 'delivery_failed') {
    error.value = 'Не удалось доставить код. Проверьте канал или попробуйте позже.'
  } else if (code === 'temporarily_unavailable') {
    error.value = 'Сервис временно недоступен. Попробуйте позже.'
  } else if (code === 'rate_limited') {
    error.value = 'Слишком много попыток. Подождите и попробуйте снова.'
  } else if (!e.response) {
    error.value = 'Ошибка сети. Проверьте интернет и попробуйте снова.'
  } else {
    error.value = 'Ошибка сервера. Попробуйте позже.'
  }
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

      <div v-if="error" class="error-banner">{{ error }}</div>

      <div class="methods-list">

        <button
            class="method-btn"
            :disabled="loadingOtp"
            @click="handleEmailOtp"
        >
          <div class="method-icon method-icon--blue">
            <span v-if="activeMethod === 'email'" class="btn-spinner"></span>
            <Mail v-else :size="24" />
          </div>
          <div class="method-text">
            <span class="method-title">ОТР код на Email</span>
            <span class="method-desc">Получите код на почту</span>
          </div>
        </button>
        <button
            v-if="showTelegram"
            class="method-btn"
            :disabled="loadingOtp"
            @click="handleTelegramOtp"
        >
          <div class="method-icon method-icon--blue">
            <span v-if="activeMethod === 'telegram'" class="btn-spinner"></span>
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
    </template>

  </div>
</template>

<style scoped>
.auth-card {
  background: #ffffff;
  padding: 36px 40px 32px;
  border-radius: 24px;
  width: 100%;
  max-width: 560px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  text-align: center;
  min-height: 300px;
}

h1 {
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 10px;
}

.subtitle {
  font-size: 15px;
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
  margin-top: 28px;
  background: none;
  border: none;
  color: #64748b;
  font-size: 15px;
  cursor: pointer;
  transition: color 0.2s;
}

.back-link:hover { color: #0f172a; }

@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 640px) {
  .auth-card { padding: 28px 20px 24px; border-radius: 20px; }
  h1 { font-size: 22px; }
}
</style>