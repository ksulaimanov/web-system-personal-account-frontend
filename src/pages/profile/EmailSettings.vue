<script setup lang="ts">
import { ref, computed, inject, watch, onMounted } from 'vue'
import { Mail, KeyRound } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

import BaseInput from '@/components/ui/BaseInput.vue'
import SettingsSectionFeedback from '@/components/ui/SettingsSectionFeedback.vue'
import { settingsSecurityContextKey } from '@/pages/profile/settingsSecurityContext'
import { useSettingsSectionFeedback } from '@/pages/profile/useSettingsFeedback'
import { useSettingsSecurityStore } from '@/store/settingsSecurityStore'

const OTP_LENGTH = 6
const { t } = useI18n()
const ctx = inject(settingsSecurityContextKey)
const store = useSettingsSecurityStore()

// Поля формы
const currentPassword = ref('')
const newEmail = ref('')
const otp = ref('')

// Локальные состояния
const submitAttempted = ref(false)
const otpStepVisible = ref(false)
const serverFormError = ref('')

// Feedback для секции
const { sectionState, successMessage, sectionError, getFieldError } = useSettingsSectionFeedback(
    {
      state: computed(() => store.state),
      currentOperation: computed(() => store.currentOperation),
      lastError: computed(() => store.lastError),
      lastOperationMeta: computed(() => store.lastOperationMeta),
      fieldErrorsByName: computed(() => store.fieldErrorsByName),
    },
    { operation: 'change_email_start' }
)

// Сбрасываем состояние при маунте секции
onMounted(() => {
  ctx?.clearState()
})

const isSubmitting = computed(() =>
    sectionState.value === 'loading' &&
    !otpStepVisible.value
)

const normalizedEmail = computed(() => newEmail.value.trim().toLowerCase())
const isEmailValid = computed(() => /\S+@\S+\.\S+/.test(normalizedEmail.value))
const normalizedOtp = computed(() => otp.value.replace(/\D/g, '').slice(0, OTP_LENGTH))
const isOtpValid = computed(() => normalizedOtp.value.length === OTP_LENGTH)

// Ошибки
const currentPasswordError = computed(() => {
  const serverError = getFieldError('currentPassword') ?? getFieldError('current_password') ?? ''
  if (serverError) return serverError
  if (!submitAttempted.value) return ''
  return currentPassword.value.trim() ? '' : t('settings.security.email.errors.required')
})

const newEmailError = computed(() => {
  const serverError = getFieldError('newEmail') ?? getFieldError('email') ?? ''
  if (serverError) return serverError
  if (!submitAttempted.value) return ''
  if (!newEmail.value.trim()) return t('settings.security.email.errors.required')
  if (!isEmailValid.value) return t('settings.security.email.errors.invalidEmail')
  return ''
})

const otpError = computed(() => {
  const serverError = getFieldError('otp') ?? getFieldError('otpCode') ?? ''
  if (serverError) return serverError
  if (!otpStepVisible.value || !submitAttempted.value) return ''
  if (!otp.value.trim()) return t('settings.security.email.errors.required')
  if (!isOtpValid.value) return t('settings.security.email.errors.otpLength', { length: OTP_LENGTH })
  return ''
})

// Доступность кнопок
const isStartStepDisabled = computed(() =>
    isSubmitting.value || !currentPassword.value.trim() || !newEmail.value.trim() || !isEmailValid.value
)
const isOtpStepDisabled = computed(() => isSubmitting.value || !isOtpValid.value || !otpStepVisible.value)

// Actions
async function goToOtpStep() {
  submitAttempted.value = true
  serverFormError.value = ''
  if (isStartStepDisabled.value) return

  newEmail.value = normalizedEmail.value
  await ctx?.startEmailChange(currentPassword.value, newEmail.value)
  if (store.state !== 'success') {
    serverFormError.value = sectionError.value ?? ''
    return
  }

  otpStepVisible.value = true
  otp.value = ''
  submitAttempted.value = false
  ctx?.clearState()
}

async function submitOtpStep() {
  submitAttempted.value = true
  serverFormError.value = ''
  if (isOtpStepDisabled.value) return

  await ctx?.confirmEmailOtp(newEmail.value, normalizedOtp.value)
  if (store.state !== 'success') {
    serverFormError.value = sectionError.value ?? ''
    return
  }

  currentPassword.value = ''
  newEmail.value = ''
  otp.value = ''
  otpStepVisible.value = false
  submitAttempted.value = false
  ctx?.clearState()
}

// Watchers
watch([currentPassword, newEmail, otp], () => {
  if (!submitAttempted.value) return
  serverFormError.value = ''
  ctx?.clearState()
})

watch(otp, (value) => {
  const sanitized = value.replace(/\D/g, '').slice(0, OTP_LENGTH)
  if (sanitized !== value) otp.value = sanitized
})
</script>

<template>
  <section class="email-settings" :aria-label="t('settings.security.email.title')">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--email" aria-hidden="true">
          <Mail :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">{{ t('settings.security.email.title') }}</h2>
          <p class="card-head-desc">{{ t('settings.security.email.description') }}</p>
        </div>
      </div>

      <div class="card-body">
        <SettingsSectionFeedback
            :state="sectionState"
            :success-message="successMessage"
            :section-error="serverFormError || sectionError"
        />

        <div v-if="!otpStepVisible" class="form-fields">
          <BaseInput
              v-model="currentPassword"
              type="password"
              :label="t('settings.security.email.passwordLabel')"
              :placeholder="t('settings.security.email.passwordPlaceholder')"
              :error="currentPasswordError"
              autocomplete="current-password"
          />

          <BaseInput
              v-model="newEmail"
              type="email"
              :label="t('settings.security.email.newEmailLabel')"
              :placeholder="t('settings.security.email.newEmailPlaceholder')"
              :error="newEmailError"
              autocomplete="email"
          />

          <button class="submit-btn" :disabled="isStartStepDisabled" @click="goToOtpStep">
            {{ isSubmitting ? t('settings.security.email.savingBtn') : t('settings.security.email.saveBtn') }}
          </button>
        </div>

        <div v-if="otpStepVisible" class="form-fields">
          <BaseInput
              v-model="otp"
              type="text"
              :label="t('settings.security.email.otpLabel')"
              :placeholder="t('settings.security.email.otpPlaceholder')"
              :error="otpError"
              inputmode="numeric"
              maxlength="6"
          />
          <button class="submit-btn" :disabled="isOtpStepDisabled" @click="submitOtpStep">
            {{ isSubmitting ? t('settings.security.email.savingBtn') : t('settings.security.email.confirmOtpBtn') }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.email-settings {
  padding: 0;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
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
  padding: 0;
}

.email-form--otp {
  margin-top: 0;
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
