<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Eye, EyeOff, Lock } from 'lucide-vue-next'
import BaseInput from '@/components/ui/BaseInput.vue'
import { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'

type PasswordMode = 'set' | 'change'
const MIN_PASSWORD_LENGTH = 6

const { t } = useI18n()
const {
  isSubmitting,
  lastOperation,
  errorMessage,
  getFieldError,
  clearState,
  submitSetPassword,
  submitChangePassword,
} = useSettingsSecurity()

const mode = ref<PasswordMode>('set')
const currentPassword = ref('')
const newPassword = ref('')
const confirmNewPassword = ref('')
const submitAttempted = ref(false)
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const title = computed(() =>
  mode.value === 'set'
    ? t('settings.password.setTitle')
    : t('settings.password.changeTitle'),
)
const submitLabel = computed(() =>
  mode.value === 'set'
    ? t('settings.password.setSubmit')
    : t('settings.password.changeSubmit'),
)
const submitLoadingLabel = computed(() =>
  mode.value === 'set'
    ? t('settings.password.setSubmitLoading')
    : t('settings.password.changeSubmitLoading'),
)
const currentPasswordValidationError = computed(() => {
  if (mode.value !== 'change') {
    return ''
  }

  return currentPassword.value.trim()
    ? ''
    : t('settings.password.errors.required')
})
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
const currentPasswordServerError = computed(() =>
  mode.value === 'change'
    ? getFieldError('currentPassword') ?? getFieldError('current_password') ?? ''
    : '',
)
const newPasswordServerError = computed(() =>
  getFieldError('newPassword') ?? getFieldError('new_password') ?? '',
)
const confirmPasswordServerError = computed(() =>
  getFieldError('confirmNewPassword')
    ?? getFieldError('confirm_password')
    ?? '',
)
const currentPasswordError = computed(() => {
  if (currentPasswordServerError.value) {
    return currentPasswordServerError.value
  }

  if (mode.value !== 'change' || !submitAttempted.value) {
    return ''
  }

  return currentPasswordValidationError.value
})
const newPasswordError = computed(() => {
  if (newPasswordServerError.value) {
    return newPasswordServerError.value
  }

  if (!submitAttempted.value) {
    return ''
  }

  return newPasswordValidationError.value
})
const confirmPasswordError = computed(() => {
  if (confirmPasswordServerError.value) {
    return confirmPasswordServerError.value
  }

  if (!submitAttempted.value) {
    return ''
  }

  return confirmPasswordValidationError.value
})
const hasValidationErrors = computed(() =>
  Boolean(
    currentPasswordValidationError.value
      || newPasswordValidationError.value
      || confirmPasswordValidationError.value,
  ),
)
const isSubmitDisabled = computed(() => {
  return isSubmitting.value || hasValidationErrors.value
})
const formError = computed(() => {
  if (!submitAttempted.value) {
    return ''
  }

  return errorMessage.value ?? ''
})

function setMode(nextMode: PasswordMode): void {
  currentPassword.value = ''
  newPassword.value = ''
  confirmNewPassword.value = ''
  showCurrentPassword.value = false
  showNewPassword.value = false
  showConfirmPassword.value = false
  submitAttempted.value = false
  clearState()
  mode.value = nextMode
}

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

  const result = mode.value === 'set'
    ? await submitSetPassword(newPassword.value)
    : await submitChangePassword(currentPassword.value, newPassword.value)

  if (!result.ok) {
    return
  }

  resetFormValues()
  submitAttempted.value = false
  clearState()
}

watch([currentPassword, newPassword, confirmNewPassword], () => {
  if (!submitAttempted.value) {
    return
  }

  if (lastOperation.value === 'set_password' || lastOperation.value === 'change_password') {
    clearState()
  }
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
          <p class="card-head-desc">
            {{ t('settings.password.description') }}
          </p>
        </div>
      </div>

      <div class="card-body">
        <div class="mode-switch" :aria-label="t('settings.password.modeSwitchAriaLabel')">
          <button
            class="mode-btn"
            :class="{ 'mode-btn--active': mode === 'set' }"
            type="button"
            :aria-pressed="mode === 'set'"
            @click="setMode('set')"
          >
            {{ t('settings.password.modeSet') }}
          </button>
          <button
            class="mode-btn"
            :class="{ 'mode-btn--active': mode === 'change' }"
            type="button"
            :aria-pressed="mode === 'change'"
            @click="setMode('change')"
          >
            {{ t('settings.password.modeChange') }}
          </button>
        </div>

        <form class="password-form" :aria-label="title" @submit.prevent="handleSubmit">
          <h3 class="form-title">{{ title }}</h3>

          <BaseInput
            v-if="mode === 'change'"
            v-model="currentPassword"
            :label="t('settings.password.currentPasswordLabel')"
            :error="currentPasswordError"
            :type="showCurrentPassword ? 'text' : 'password'"
            :placeholder="t('settings.password.currentPasswordPlaceholder')"
            autocomplete="current-password"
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
            :label="t('settings.password.confirmNewPasswordLabel')"
            :error="confirmPasswordError"
            :type="showConfirmPassword ? 'text' : 'password'"
            :placeholder="t('settings.password.confirmNewPasswordPlaceholder')"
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
            {{ isSubmitting ? submitLoadingLabel : submitLabel }}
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
  display: grid;
  gap: 16px;
  font-size: 14px;
  color: #475569;
}

.mode-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mode-btn {
  height: 38px;
  border: 1px solid #dbe3f0;
  border-radius: 10px;
  background: #fff;
  color: #475569;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.mode-btn--active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.password-form {
  border: 1px dashed #d7deea;
  border-radius: 12px;
  padding: 14px;
  background: #fafcff;
}

.form-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.submit-btn {
  margin-top: 14px;
  height: 44px;
  border: none;
  border-radius: 10px;
  padding: 0 14px;
  font-size: 14px;
  font-weight: 600;
  background: #d9dee7;
  color: #6b7280;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.submit-btn:disabled {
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
