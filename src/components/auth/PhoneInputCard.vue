<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Info, Phone } from 'lucide-vue-next'
import { Phone, Info } from 'lucide-vue-next'
import { useAuthStore } from "../../store/authFlowStore"
import { startAuth, sendTelegramOtp, sendEmailOtp } from "../../services/authApi"
import { ROUTE_NAMES } from '../../app/router/routeNames'

import BaseInput from '../ui/BaseInput.vue'

import { useAuthStore } from '../../store/authFlowStore'
import { sendEmailOtp, sendTelegramOtp, startAuth } from '../../services/authApi'
import { normalizeEmail } from '../../utils/email'
import {
  extractLocalKgPhone,
  formatLocalKgPhone,
  isValidKgPhone,
  normalizeKgPhone
} from '../../utils/phone'

const router = useRouter()
const auth = useAuthStore()

const phone = ref('')
const email = ref('')
const error = ref('')
const showTestNumbers = ref(false)
const touched = ref(false)
const submitted = ref(false)

const displayPhone = computed({
  get: () => formatLocalKgPhone(phone.value),
  set: (val: string) => {
    phone.value = extractLocalKgPhone(val)

    if (touched.value || submitted.value) {
      validatePhone()
    } else {
      error.value = ''
    }
  }
})

const isValid = computed(() => isValidKgPhone(phone.value))

const normalizedPhone = computed(() => normalizeKgPhone(phone.value))
const normalizedEmail = computed(() => normalizeEmail(email.value))

const validatePhone = () => {

  if (!phone.value) {
    error.value = ''
    return
  }

  if (!isValid.value) {
    error.value = 'Введите корректный номер телефона'
    return
  }

  error.value = ''
}

const handleBlur = () => {
  touched.value = true
  validatePhone()
}

const handleContinue = async () => {

  submitted.value = true
  touched.value = true
  validatePhone()

  if (!isValid.value) return

  try {

    const result = await startAuth(normalizedPhone.value)

    auth.setPhone(normalizedPhone.value)

    if (result.status === "NEED_EMAIL") {
      auth.setEmailRequired(true)

      router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
      return
    }

    if (result.status === "SELECT_METHOD") {
      auth.setLoginMethods({ telegramSubscribed: true, hasPassword: true })
      router.push({ name: ROUTE_NAMES.LOGIN_METHOD })
    }

    if (result.status === "OTP_SENT") {

      if (!result.channel) {
        error.value = "Не удалось определить канал отправки"
        return
      }

      auth.setOtpChannel(result.channel)


      if (result.channel === "TELEGRAM") {
        await sendTelegramOtp(normalizedPhone.value)
      }

      if (result.channel === "EMAIL") {
        await sendEmailOtp(normalizedPhone.value, normalizedEmail.value)
      }

      await router.push({
        name: "otp",
        params: { channel: result.channel }
      })

    }

  } catch (_exception: unknown) {
    error.value = "Ошибка сервера"
  }
}
</script>

<template>
  <div class="auth-card">
    <div class="icon-circle">
      <Phone :size="32" />
    </div>

    <h1>Вход в личный кабинет</h1>
    <p class="subtitle">Введите номер телефона для входа</p>

    <div class="form-container">
      <BaseInput
          label="Номер телефона"
          v-model="displayPhone"
          placeholder="700 00 00 00"
          maxlength="12"
          :error="error"
          type="tel"
          @blur="handleBlur"
      >
        <template #prefix>
          <span class="prefix">+996</span>
        </template>
      </BaseInput>

      <button
          class="submit-btn"
          :disabled="!isValid"
          @click="handleContinue"
      >
        Продолжить
      </button>
    </div>

    <button
        type="button"
        @click="showTestNumbers = !showTestNumbers"
        class="test-numbers-btn"
    >
      <Info :size="16" />
      {{ showTestNumbers ? 'Скрыть тестовые номера' : 'Показать тестовые номера' }}
    </button>

    <div v-if="showTestNumbers" class="test-numbers-box">
      <p>+996 700 09 09 09</p>
      <p>+996 555 12 34 56</p>
    </div>

    <p class="support-text">
      Нет доступа к номеру? <a href="#">Обратитесь в поддержку</a>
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

.prefix {
  font-weight: 500;
  margin-right: 8px;
  color: #64748b;
  white-space: nowrap;
  font-size: 16px;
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

.support-text {
  margin-top: 28px;
  font-size: 15px;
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