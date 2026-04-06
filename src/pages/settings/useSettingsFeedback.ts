import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { SettingsSecurityClientStatus } from '@/services/settingsSecurityClient.ts'
import type { SettingsSecurityOperation } from '@/types/domain/settingsSecurity.ts'

export type SectionFeedbackState = 'idle' | 'loading' | 'success' | 'error'

export interface SectionFeedback {
    state: SectionFeedbackState
    successMessage: string | null
    sectionError: string | null
    fieldErrors: Record<string, string>
}

const ERROR_CODE_TO_I18N: Record<string, string> = {
    CURRENT_PASSWORD_INVALID: 'settings.security.errors.currentPasswordInvalid',
    EMAIL_ALREADY_USED: 'settings.security.errors.emailAlreadyUsed',
    OTP_INVALID: 'settings.security.errors.otpInvalid',
    OTP_EXPIRED: 'settings.security.errors.otpExpired',
    OTP_ATTEMPTS_EXCEEDED: 'settings.security.errors.otpAttemptsExceeded',
}

const STATUS_TO_I18N: Record<Exclude<SettingsSecurityClientStatus, 'ok'>, string> = {
    validation_error: 'settings.security.errors.validationError',
    business_error: 'settings.security.errors.businessError',
    unauthorized: 'settings.security.errors.unauthorized',
    server_error: 'settings.security.errors.serverError',
    network_error: 'settings.security.errors.networkError',
}

const OPERATION_SUCCESS_I18N: Record<SettingsSecurityOperation, string> = {
    set_password: 'settings.security.success.passwordSet',
    change_password: 'settings.security.success.passwordChanged',
    change_email_start: 'settings.security.success.emailChangeStarted',
    change_email_confirm_otp: 'settings.security.success.emailChangeConfirmed',
    change_email_full_flow: 'settings.security.success.emailChanged',
}

export interface UseSectionFeedbackOptions {
    operation?: SettingsSecurityOperation | null
}

export function useSettingsSectionFeedback(
    storeState: {
        state: { value: string }
        currentOperation: { value: SettingsSecurityOperation | null }
        lastError: { value: { status: string; code: string | null; message: string | null; fieldErrors: { field: string; message: string }[] } | null }
        lastOperationMeta: { value: { operation: SettingsSecurityOperation | null; success: boolean } }
        fieldErrorsByName: { value: Record<string, string> }
    },
    options: UseSectionFeedbackOptions = {},
) {
    const { t } = useI18n()
    const { operation = null } = options

    const isOwner = computed(() => {
        if (operation === null) return true
        const state = storeState.state.value
        if (state === 'loading') {
            return storeState.currentOperation.value === operation
        }
        return storeState.lastOperationMeta.value.operation === operation
    })

    const sectionState = computed<SectionFeedbackState>(() => {
        if (!isOwner.value) return 'idle'
        return storeState.state.value as SectionFeedbackState
    })

    const successMessage = computed<string | null>(() => {
        if (sectionState.value !== 'success') return null

        const op = storeState.lastOperationMeta.value.operation
        if (!op) return t('settings.security.success.generic')

        const key = OPERATION_SUCCESS_I18N[op]
        return key ? t(key) : t('settings.security.success.generic')
    })

    const sectionError = computed<string | null>(() => {
        if (sectionState.value !== 'error') return null

        const err = storeState.lastError.value
        if (!err) return t('settings.security.errors.unknownError')

        if ((err.fieldErrors?.length ?? 0) > 0) return null

        if (err.code && ERROR_CODE_TO_I18N[err.code]) {
            return t(ERROR_CODE_TO_I18N[err.code])
        }

        const statusKey = STATUS_TO_I18N[err.status as Exclude<SettingsSecurityClientStatus, 'ok'>]
        if (statusKey) return t(statusKey)

        return err.message ?? t('settings.security.errors.unknownError')
    })

    const fieldErrors = computed<Record<string, string>>(() => {
        if (sectionState.value !== 'error') return {}
        return storeState.fieldErrorsByName.value
    })

    function getFieldError(fieldName: string): string | null {
        return fieldErrors.value[fieldName] ?? null
    }

    const feedback = computed<SectionFeedback>(() => ({
        state: sectionState.value,
        successMessage: successMessage.value,
        sectionError: sectionError.value,
        fieldErrors: fieldErrors.value,
    }))

    return {
        feedback,
        sectionState,
        successMessage,
        sectionError,
        fieldErrors,
        getFieldError,
    }
}

export function useSectionSubmitState() {
    const isSubmitting = ref(false)

    async function withSubmit(fn: () => Promise<unknown>) {
        if (isSubmitting.value) return
        isSubmitting.value = true
        try {
            await fn()
        } finally {
            isSubmitting.value = false
        }
    }

    return { isSubmitting, withSubmit }
}