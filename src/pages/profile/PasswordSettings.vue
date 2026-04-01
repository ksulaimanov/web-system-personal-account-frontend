<script setup lang="ts">
import { ref, inject, computed, onMounted, watch } from 'vue'
import { KeyRound, Eye, EyeOff } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

import BaseInput from '@/components/ui/BaseInput.vue'
import { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'
import { useAuthStore } from '@/store/authFlowStore'

const MIN_PASSWORD_LENGTH = 8
import SettingsSectionFeedback from '@/components/ui/SettingsSectionFeedback.vue'
import { settingsSecurityContextKey } from '@/pages/profile/settingsSecurityContext'
import { useSettingsSectionFeedback } from '@/pages/profile/useSettingsFeedback'
import { useSettingsSecurityStore } from '@/store/settingsSecurityStore'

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
const ctx = inject(settingsSecurityContextKey)
const store = useSettingsSecurityStore()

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

const localError = ref<string | null>(null)

const { sectionState, successMessage, sectionError, getFieldError } = useSettingsSectionFeedback(
    {
      state: computed(() => store.state),
      currentOperation: computed(() => store.currentOperation),
      lastError: computed(() => store.lastError),
      lastOperationMeta: computed(() => store.lastOperationMeta),
      fieldErrorsByName: computed(() => store.fieldErrorsByName),
    },
    { operation: 'change_password' },
)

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
const formError = computed(() => (submitAttempted.value ? (errorMessage.value ?? '') : ''))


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

  clearState()
})

onMounted(() => {
  ctx?.clearState()
})

const isSubmitting = computed(() => sectionState.value === 'loading')
function validateLocal(): boolean {
  localError.value = null

  if (!newPassword.value) {
    localError.value = t('settings.security.errors.newPasswordRequired')
    return false
  }
  if (newPassword.value.length < 6) {
    localError.value = t('settings.security.errors.passwordTooShort')
    return false
  }
  if (newPassword.value !== confirmPassword.value) {
    localError.value = t('settings.security.errors.passwordMismatch')
    return false
  }

  return true
}

async function handleSubmit() {
  if (isSubmitting.value) return

  ctx?.clearState()
  localError.value = null

  if (!validateLocal()) return

  await ctx?.submitChangePassword(currentPassword.value, newPassword.value)

</script>

<template>
  <section class="password-settings" :aria-label="t('settings.security.password.title')">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--password" aria-hidden="true">
          <KeyRound :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">{{ t('settings.security.password.title') }}</h2>
          <p class="card-head-desc">{{ t('settings.security.password.description') }}</p>
        </div>
      </div>

      <div class="card-body">
        <SettingsSectionFeedback
            :state="sectionState"
            :success-message="successMessage"
            :section-error="sectionError"
            class="card-feedback"
        />

        <BaseInput
            v-model="currentPassword"
            :type="showCurrentPassword ? 'text' : 'password'"
            :label="t('settings.security.password.currentLabel')"
            :placeholder="t('settings.security.password.currentPlaceholder')"
            :error="getFieldError('currentPassword') ?? undefined"
            autocomplete="current-password"
        >
          <template #suffix>
            <button
                type="button"
                class="toggle-password-btn"
                :aria-label="showCurrentPassword ? t('settings.security.password.hidePassword') : t('settings.security.password.showPassword')"
                :aria-pressed="showCurrentPassword"
                @click="showCurrentPassword = !showCurrentPassword"
            >
              <EyeOff v-if="showCurrentPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </template>
        </BaseInput>

        <BaseInput
            v-model="newPassword"
            :type="showNewPassword ? 'text' : 'password'"
            :label="t('settings.security.password.newLabel')"
            :placeholder="t('settings.security.password.newPlaceholder')"
            :error="getFieldError('newPassword') ?? localError ?? undefined"
            autocomplete="new-password"
        >
          <template #suffix>
            <button
                type="button"
                class="toggle-password-btn"
                :aria-label="showNewPassword ? t('settings.security.password.hidePassword') : t('settings.security.password.showPassword')"
                :aria-pressed="showNewPassword"
                @click="showNewPassword = !showNewPassword"
            >
              <EyeOff v-if="showNewPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </template>
        </BaseInput>

        <BaseInput
            v-model="confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            :label="t('settings.security.password.confirmLabel')"
            :placeholder="t('settings.security.password.confirmPlaceholder')"
            :error="(newPassword !== confirmPassword && confirmPassword.length > 0)
            ? t('settings.security.errors.passwordMismatch')
            : undefined"
            autocomplete="new-password"
        >
          <template #suffix>
            <button
                type="button"
                class="toggle-password-btn"
                :aria-label="showConfirmPassword ? t('settings.security.password.hidePassword') : t('settings.security.password.showPassword')"
                :aria-pressed="showConfirmPassword"
                @click="showConfirmPassword = !showConfirmPassword"
            >
              <EyeOff v-if="showConfirmPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </template>
        </BaseInput>

        <button class="submit-btn" :disabled="isSubmitting" @click="handleSubmit">
          <span v-if="isSubmitting" class="submit-btn__spinner" aria-hidden="true" />
          {{ isSubmitting ? t('settings.security.password.savingBtn') : t('settings.security.password.saveBtn') }}
        </button>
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
</style>
