<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Eye, EyeOff, Lock } from 'lucide-vue-next'

import BaseInput from '@/components/ui/BaseInput.vue'
import { useSettingsSecurity } from '@/pages/settings/useSettingsSecurity.ts'
import { useAuthStore } from '@/store/authFlowStore.ts'

const MIN_PASSWORD_LENGTH = 8

const { t } = useI18n()
const authStore = useAuthStore()
const {
  isSubmitting,
  currentOperation,
  errorMessage,
  errorCode,
  getFieldError,
  clearState,
  submitSetPassword,
  submitChangePassword,
} = useSettingsSecurity()

const hasPassword = computed(() => authStore.hasPassword)
const isPasswordSubmitting = computed(() =>
  isSubmitting.value
  && (currentOperation.value === 'set_password' || currentOperation.value === 'change_password'),
)

const currentPassword = ref('')
const newPassword = ref('')
const confirmNewPassword = ref('')
const submitAttempted = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const localFormError = ref('')

const submitLoadingLabel = computed(() =>
  hasPassword.value
    ? t('settings.password.changeSubmitLoading')
    : t('settings.password.setSubmitLoading'),
)

const currentPasswordValidationError = computed(() =>
  hasPassword.value && !currentPassword.value.trim()
    ? t('settings.password.errors.required')
    : '',
)

const newPasswordValidationError = computed(() => {
  if (!newPassword.value.trim()) {
    return t('settings.password.errors.required')
  }

  if (newPassword.value.length < MIN_PASSWORD_LENGTH) {
    return t('settings.password.errors.minLength', { min: MIN_PASSWORD_LENGTH })
  }

  return ''
})

const confirmPasswordValidationError = computed(() => {
  if (!confirmNewPassword.value.trim()) {
    return t('settings.password.errors.required')
  }

  if (confirmNewPassword.value !== newPassword.value) {
    return t('settings.password.errors.mismatch')
  }

  return ''
})

const currentPasswordError = computed(() => {
  const serverError = getFieldError('currentPassword') ?? getFieldError('current_password') ?? ''
  if (serverError) {
    return serverError
  }

  return submitAttempted.value ? currentPasswordValidationError.value : ''
})

const newPasswordError = computed(() => {
  const serverError = getFieldError('newPassword') ?? getFieldError('new_password') ?? ''
  if (serverError) {
    return serverError
  }

  return submitAttempted.value ? newPasswordValidationError.value : ''
})

const confirmPasswordError = computed(() => {
  const serverError = getFieldError('confirmNewPassword') ?? getFieldError('confirm_password') ?? ''
  if (serverError) {
    return serverError
  }

  return submitAttempted.value ? confirmPasswordValidationError.value : ''
})

const hasValidationErrors = computed(() =>
  Boolean(
    currentPasswordValidationError.value
      || newPasswordValidationError.value
      || confirmPasswordValidationError.value,
  ),
)

const isSubmitDisabled = computed(() => isPasswordSubmitting.value || hasValidationErrors.value)
const formError = computed(() =>
  submitAttempted.value ? (localFormError.value || errorMessage.value || '') : '',
)

function resetFormValues(): void {
  currentPassword.value = ''
  newPassword.value = ''
  confirmNewPassword.value = ''
  showCurrentPassword.value = false
  showNewPassword.value = false
  showConfirmPassword.value = false
}

async function handleSubmit(): Promise<void> {
  submitAttempted.value = true
  localFormError.value = ''

  if (!authStore.phone.trim()) {
    localFormError.value = t('settings.page.missingPhone')
    return
  }

  if (isSubmitDisabled.value) {
    return
  }

  const isSetPasswordFlow = !hasPassword.value
  const result = hasPassword.value
    ? await submitChangePassword(authStore.phone, currentPassword.value, newPassword.value)
    : await submitSetPassword(authStore.phone, newPassword.value)

  if (!result.ok) {
    if (isSetPasswordFlow && (errorCode.value ?? '').toUpperCase() === 'PASSWORD_ALREADY_SET') {
      authStore.setHasPassword(true)
    }

    return
  }

  if (isSetPasswordFlow) {
    authStore.setHasPassword(true)
  }

  resetFormValues()
  submitAttempted.value = false
  clearState()
}

watch([currentPassword, newPassword, confirmNewPassword], () => {
  if (!submitAttempted.value) {
    return
  }

  localFormError.value = ''
  clearState()
})
</script>

<template>
  <section class="password-settings" role="region" :aria-label="t('settings.password.sectionAriaLabel')">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--password" aria-hidden="true">
          <Lock :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">{{ t('settings.password.title') }}</h2>
          <p class="card-head-desc">{{ t('settings.password.description') }}</p>
        </div>
      </div>

      <div class="card-body">
        <form
          class="password-form"
          :aria-label="t('settings.password.changeTitle')"
          autocomplete="off"
          @submit.prevent="handleSubmit"
        >
          <input
            class="autofill-trap"
            type="text"
            name="settings-username-trap"
            autocomplete="username"
            tabindex="-1"
          />
          <input
            class="autofill-trap"
            type="password"
            name="settings-password-trap"
            autocomplete="current-password"
            tabindex="-1"
          />
          <BaseInput
            v-if="hasPassword"
            v-model="currentPassword"
            :label="t('settings.password.currentPasswordLabel')"
            :error="currentPasswordError"
            :type="showCurrentPassword ? 'text' : 'password'"
            :placeholder="t('settings.password.currentPasswordPlaceholder')"
            name="settings-current-password"
            autocomplete="new-password"
          >
            <template #suffix>
              <button
                type="button"
                class="toggle-password-btn"
                :aria-label="showCurrentPassword
                  ? t('settings.password.hidePassword')
                  : t('settings.password.showPassword')"
                @click="showCurrentPassword = !showCurrentPassword"
              >
                <EyeOff v-if="showCurrentPassword" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </template>
          </BaseInput>

          <BaseInput
            v-model="newPassword"
            :label="t('settings.password.newPasswordLabel')"
            :error="newPasswordError"
            :type="showNewPassword ? 'text' : 'password'"
            :placeholder="t('settings.password.newPasswordPlaceholder')"
            name="settings-new-password"
            autocomplete="new-password"
          >
            <template #suffix>
              <button
                type="button"
                class="toggle-password-btn"
                :aria-label="showNewPassword
                  ? t('settings.password.hidePassword')
                  : t('settings.password.showPassword')"
                @click="showNewPassword = !showNewPassword"
              >
                <EyeOff v-if="showNewPassword" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </template>
          </BaseInput>

          <BaseInput
            v-model="confirmNewPassword"
            :label="t('settings.password.confirmPasswordShortLabel')"
            :error="confirmPasswordError"
            :type="showConfirmPassword ? 'text' : 'password'"
            :placeholder="t('settings.password.confirmNewPasswordPlaceholder')"
            name="settings-confirm-password"
            autocomplete="new-password"
          >
            <template #suffix>
              <button
                type="button"
                class="toggle-password-btn"
                :aria-label="showConfirmPassword
                  ? t('settings.password.hidePassword')
                  : t('settings.password.showPassword')"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <EyeOff v-if="showConfirmPassword" :size="18" />
                <Eye v-else :size="18" />
              </button>
            </template>
          </BaseInput>

          <p v-if="formError" class="form-error">
            {{ formError }}
          </p>

          <button class="submit-btn" type="submit" :disabled="isSubmitDisabled">
            {{ isPasswordSubmitting ? submitLoadingLabel : t('settings.password.saveSubmit') }}
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.password-settings {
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

.card-head-icon--password {
  background: #e0f2fe;
  color: #0369a1;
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
  font-size: 14px;
  color: #475569;
}

.password-form {
  padding: 0;
}

.autofill-trap {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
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

.toggle-password-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #94a3b8;
  padding: 0;
  cursor: pointer;
}

.toggle-password-btn:hover {
  color: #64748b;
}

html.dark .card {
  background: #252a32;
  border-color: rgba(255, 255, 255, 0.12);
}

html.dark .card-head-title {
  color: #f1f5f9;
}

html.dark .card-head-desc {
  color: #b6c3dc;
}

html.dark .card-body {
  color: #dbe6fb;
}

html.dark .toggle-password-btn {
  color: #b9c6df;
}

html.dark .toggle-password-btn:hover {
  color: #f1f5f9;
}

html.dark .submit-btn {
  background: #f0047f;
}

html.dark .submit-btn:hover:not(:disabled) {
  background: #d90371;
}

html.dark .submit-btn:disabled {
  background: #5e6b86;
  color: #d5deef;
}
</style>
