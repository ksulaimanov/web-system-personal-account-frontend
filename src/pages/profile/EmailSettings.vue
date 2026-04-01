<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { KeyRound, Mail } from 'lucide-vue-next'
import BaseInput from '@/components/ui/BaseInput.vue'
import { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'
import { isValidEmail, normalizeEmail } from '@/utils/email'

const OTP_LENGTH = 6

const otpStepVisible = ref(false)
const currentPassword = ref('')
const newEmail = ref('')
const otp = ref('')
const submitAttempted = ref(false)
const serverFormError = ref('')

const {
  isSubmitting,
  errorMessage,
  getFieldError,
  clearState,
  startEmailChange,
  confirmEmailOtp,
} = useSettingsSecurity()

const normalizedEmail = computed(() => normalizeEmail(newEmail.value))
const isEmailValid = computed(() => isValidEmail(normalizedEmail.value))
const normalizedOtp = computed(() =>
  otp.value.replace(/\D/g, '').slice(0, OTP_LENGTH),
)
const isOtpValid = computed(() => normalizedOtp.value.length === OTP_LENGTH)

const currentPasswordError = computed(() => {
  const serverError = getFieldError('currentPassword') ?? getFieldError('current_password') ?? ''
  if (serverError) {
    return serverError
  }

  if (!submitAttempted.value) {
    return ''
  }

  return currentPassword.value.trim() ? '' : 'Поле обязательно для заполнения'
})
const newEmailError = computed(() => {
  const serverError = getFieldError('newEmail') ?? getFieldError('new_email') ?? ''
  if (serverError) {
    return serverError
  }

  if (!submitAttempted.value) {
    return ''
  }

  if (!newEmail.value.trim()) {
    return 'Поле обязательно для заполнения'
  }

  if (!isEmailValid.value) {
    return 'Введите корректный email'
  }

  return ''
})
const otpError = computed(() => {
  const serverError = getFieldError('otp') ?? getFieldError('otpCode') ?? ''
  if (serverError) {
    return serverError
  }

  if (!otpStepVisible.value || !submitAttempted.value) {
    return ''
  }

  if (!otp.value.trim()) {
    return 'Поле обязательно для заполнения'
  }

  if (!isOtpValid.value) {
    return `Код должен содержать ${OTP_LENGTH} цифр`
  }

  return ''
})

const isStartStepDisabled = computed(() =>
  isSubmitting.value || !currentPassword.value.trim() || !newEmail.value.trim() || !isEmailValid.value,
)
const isOtpStepDisabled = computed(() => isSubmitting.value || !isOtpValid.value || !otpStepVisible.value)
const formError = computed(() => serverFormError.value || (errorMessage.value ?? ''))

async function goToOtpStep(): Promise<void> {
  submitAttempted.value = true
  serverFormError.value = ''

  if (isStartStepDisabled.value) {
    return
  }

  const normalized = normalizedEmail.value
  newEmail.value = normalized

  const result = await startEmailChange(currentPassword.value, normalized)
  if (!result.ok) {
    serverFormError.value = errorMessage.value ?? ''
    return
  }

  otpStepVisible.value = true
  otp.value = ''
  submitAttempted.value = false
  clearState()
}

async function submitOtpStep(): Promise<void> {
  submitAttempted.value = true
  serverFormError.value = ''

  if (isOtpStepDisabled.value) {
    return
  }

  const result = await confirmEmailOtp(newEmail.value, normalizedOtp.value)
  if (!result.ok) {
    serverFormError.value = errorMessage.value ?? ''
    return
  }

  currentPassword.value = ''
  newEmail.value = ''
  otp.value = ''
  otpStepVisible.value = false
  submitAttempted.value = false
  clearState()
}

watch([currentPassword, newEmail, otp], () => {
  if (!submitAttempted.value) {
    return
  }

  serverFormError.value = ''
  clearState()
})

watch(otp, (value) => {
  const sanitized = value.replace(/\D/g, '').slice(0, OTP_LENGTH)
  if (sanitized !== value) {
    otp.value = sanitized
  }
})
</script>

<template>
  <section class="email-settings" role="region" aria-label="Email settings">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--email" aria-hidden="true">
          <Mail :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">Email</h2>
          <p class="card-head-desc">
            Управление адресом электронной почты с подтверждением по OTP.
          </p>
        </div>
      </div>

      <div class="card-body">
        <form class="email-form" aria-label="Email change start" @submit.prevent="goToOtpStep">

          <BaseInput
            v-model="currentPassword"
            label="Текущий пароль"
            :error="currentPasswordError"
            type="password"
            placeholder="Введите текущий пароль"
            autocomplete="current-password"
          >
            <template #prefix>
              <KeyRound :size="16" class="field-icon" />
            </template>
          </BaseInput>

          <BaseInput
            v-model="newEmail"
            label="Новый email"
            :error="newEmailError"
            type="email"
            placeholder="example@mail.com"
            autocomplete="email"
          >
            <template #prefix>
              <Mail :size="16" class="field-icon" />
            </template>
          </BaseInput>

          <button class="submit-btn" type="submit" :disabled="isStartStepDisabled">
            {{ isSubmitting ? 'Сохранение...' : 'Сохранить email' }}
          </button>

          <p v-if="formError" class="form-error">
            {{ formError }}
          </p>
        </form>

        <form
          v-if="otpStepVisible"
          class="email-form email-form--otp"
          aria-label="Email OTP confirm"
          @submit.prevent="submitOtpStep"
        >
          <h3 class="form-title">Подтверждение email</h3>

          <BaseInput
            v-model="otp"
            label="Код подтверждения"
            :error="otpError"
            type="text"
            placeholder="000000"
            inputmode="numeric"
            maxlength="6"
          >
            <template #prefix>
              <Mail :size="16" class="field-icon" />
            </template>
          </BaseInput>

          <button class="submit-btn" type="submit" :disabled="isOtpStepDisabled">
            {{ isSubmitting ? 'Проверка...' : 'Подтвердить email' }}
          </button>

          <p v-if="formError" class="form-error">
            {{ formError }}
          </p>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.email-settings {
  padding: 0;
}

.card {
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 16px;
  padding: 18px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.card-head-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
}

.card-head-icon--email {
  background: #dcfce7;
  color: #166534;
}

.card-head-text {
  min-width: 0;
}

.card-head-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

.card-head-desc {
  margin: 0;
  font-size: 14px;
  color: #64748b;
  line-height: 1.35;
}

.card-body {
  display: grid;
  gap: 16px;
}

.email-form {
  border: 1px solid #e6eaf2;
  border-radius: 12px;
  padding: 14px;
  background: #fff;
}

.email-form--otp {
  margin-top: -2px;
}

.form-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.field-icon {
  color: #94a3b8;
}

.submit-btn {
  margin-top: 14px;
  height: 44px;
  border: none;
  border-radius: 10px;
  padding: 0 14px;
  font-size: 14px;
  font-weight: 600;
  background: #2563eb;
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.submit-btn:disabled {
  background: #d9dee7;
  color: #6b7280;
  cursor: not-allowed;
}

.form-error {
  margin: 10px 0 0;
  font-size: 13px;
  color: #ef4444;
}
</style>
