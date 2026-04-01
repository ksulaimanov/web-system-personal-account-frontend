<script setup lang="ts">
import axios from 'axios'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Info, Phone } from 'lucide-vue-next'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import BaseInput from '@/components/ui/BaseInput.vue'
import {
  startAuth,
  type AuthApiErrorResponse
} from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore'

import {
  extractLocalKgPhone,
  formatLocalKgPhone,
  getKgPhoneValidationError,
  isValidKgPhone,
  normalizeKgPhone,
} from '@/utils/phone'

const router = useRouter()
const auth = useAuthStore()

const phone = ref(extractLocalKgPhone(auth.phone))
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

function handlePhoneKeydown(event: KeyboardEvent): void {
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

function handlePhoneBeforeInput(event: InputEvent): void {
  if (!event.inputType.startsWith('insert')) {
    return
  }

  if (event.data && /\D/.test(event.data)) {
    event.preventDefault()
  }
}

function handlePhonePaste(event: ClipboardEvent): void {
  event.preventDefault()
  const rawValue = event.clipboardData?.getData('text') ?? ''
  displayPhone.value = rawValue
}

function handlePhoneDrop(event: DragEvent): void {
  event.preventDefault()
}

type StartAuthErrorCode =
  | 'bad_request'
  | 'conflict'
  | 'internal_error'
  | 'invalid_phone'
  | 'not_found'
  | 'service_unavailable'
  | 'validation_error'

const resolveStartAuthError = (exception: unknown): string => {
  if (!axios.isAxiosError(exception)) {
    return 'Ошибка сервера. Попробуйте позже.'
  }

  if (!exception.response) {
    return 'Ошибка сети. Проверьте интернет.'
  }

  const code = exception.response.data?.code as StartAuthErrorCode | undefined

  if (code === 'invalid_phone') {
    return 'Поддерживаются только номера NurTelecom с кодом 500-509 или 700-709'
  }

  if (code === 'validation_error' || code === 'bad_request') {
    return 'Введите номер в формате +996 и проверьте код оператора'
  }

  if (code === 'not_found') {
    return 'Номер не найден. Проверьте правильность ввода.'
  }

  if (code === 'service_unavailable') {
    return 'Сервис временно недоступен. Попробуйте позже.'
  }

  const message = (exception.response.data as AuthApiErrorResponse | undefined)?.message?.trim()
  return message || 'Ошибка сервера. Попробуйте позже.'
}

const validatePhone = () => {
  if (!phone.value) {
    error.value = ''
    return
  }

  const validationError = getKgPhoneValidationError(phone.value)
  if (validationError) {
    error.value = validationError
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
    auth.startFlow(normalizedPhone.value)

    if (result.status === "NEED_EMAIL") {
      auth.setLoginMethods({
        telegramSubscribed: false,
        hasPassword: false,
      })
      auth.setEmailRequired(true)

      await router.push({ name: ROUTE_NAMES.EMAIL_INPUT })
      return
    }

    if (result.status === "SELECT_METHOD") {
      auth.setLoginMethods({
        telegramSubscribed: false,
        hasPassword: true,
      })
      await router.push({ name: ROUTE_NAMES.LOGIN_METHOD })
      return
    }

    if (result.status === "OTP_SENT") {
      if (!result.channel) {
        error.value = "Не удалось определить канал отправки"
        return
      }

      auth.setLoginMethods({
        telegramSubscribed: result.channel === 'TELEGRAM',
        hasPassword: false,
      })
      auth.setOtpChannel(result.channel)
      auth.setOtpEntryRouteName(ROUTE_NAMES.LOGIN_PHONE)
      auth.setResendAvailableAt(result.resendAfter ?? 60)

      await router.push({
        name: ROUTE_NAMES.OTP,
        params: { channel: result.channel },
      })
    }
  } catch (exception: unknown) {
    error.value = resolveStartAuthError(exception)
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

    <form class="form-container" autocomplete="on" @submit.prevent="handleContinue">
      <BaseInput
          label="Номер телефона"
          v-model="displayPhone"
          placeholder="700 00 00 00"
          maxlength="12"
          :error="error"
          type="tel"
          name="phone"
          autocomplete="tel-national"
          inputmode="numeric"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          @keydown="handlePhoneKeydown"
          @beforeinput="handlePhoneBeforeInput"
          @paste="handlePhonePaste"
          @drop="handlePhoneDrop"
          @blur="handleBlur"
      >
        <template #prefix>
          <span class="prefix">+996</span>
        </template>
      </BaseInput>

      <button
          class="submit-btn"
          :disabled="!isValid"
          type="submit"
      >
        Продолжить
      </button>
    </form>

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
  display: flex;
  align-items: center;
  font-weight: 400;
  line-height: inherit;
  margin-right: 0;
  color: #94a3b8;
  white-space: nowrap;
  font-family: inherit;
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