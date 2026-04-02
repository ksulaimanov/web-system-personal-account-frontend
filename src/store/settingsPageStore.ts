import { defineStore } from 'pinia'
import { ref } from 'vue'

import type {
    SettingsFormDrafts,
    SettingsPageError,
    SettingsPageLoadState,
    SettingsSection,
    SettingsSectionError,
    SettingsSectionMode,
} from '@/types/domain/settingsPage'

const defaultFormDrafts = (): SettingsFormDrafts => ({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    newEmail: '',
    otp: '',
})

const defaultSectionModes = (): Record<SettingsSection, SettingsSectionMode> => ({
    password: 'view',
    email: 'view',
})

const defaultSectionErrors = (): Record<SettingsSection, SettingsSectionError> => ({
    password: { message: null, code: null },
    email: { message: null, code: null },
})

const defaultPageError = (): SettingsPageError => ({
    message: null,
    code: null,
})

export const useSettingsPageStore = defineStore('settingsPage', () => {
    const pageState = ref<SettingsPageLoadState>('idle')
    const pageError = ref<SettingsPageError>(defaultPageError())
    const savingSection = ref<SettingsSection | null>(null)
    const sectionModes = ref<Record<SettingsSection, SettingsSectionMode>>(defaultSectionModes())
    const sectionErrors = ref<Record<SettingsSection, SettingsSectionError>>(defaultSectionErrors())
    const formDrafts = ref<SettingsFormDrafts>(defaultFormDrafts())

    function initPage() {
        pageState.value = 'loading'
        pageError.value = defaultPageError()
        savingSection.value = null
        sectionModes.value = defaultSectionModes()
        sectionErrors.value = defaultSectionErrors()
        formDrafts.value = defaultFormDrafts()
    }

    function markPageReady() {
        pageState.value = 'ready'
    }

    function markPageError(error: SettingsPageError) {
        pageError.value = error
        pageState.value = 'error'
    }

    function setSectionMode(section: SettingsSection, mode: SettingsSectionMode) {
        sectionModes.value[section] = mode
    }

    function setSectionError(section: SettingsSection, error: SettingsSectionError) {
        sectionErrors.value[section] = error
    }

    function clearSectionError(section: SettingsSection) {
        sectionErrors.value[section] = { message: null, code: null }
    }

    function setSavingSection(section: SettingsSection | null) {
        savingSection.value = section
    }

    function updateFormDraft<K extends keyof SettingsFormDrafts>(
        field: K,
        value: SettingsFormDrafts[K],
    ) {
        formDrafts.value[field] = value
    }

    function clearFormDrafts() {
        formDrafts.value = defaultFormDrafts()
    }

    function reset() {
        pageState.value = 'idle'
        pageError.value = defaultPageError()
        savingSection.value = null
        sectionModes.value = defaultSectionModes()
        sectionErrors.value = defaultSectionErrors()
        formDrafts.value = defaultFormDrafts()
    }

    return {
        pageState,
        pageError,
        savingSection,
        sectionModes,
        sectionErrors,
        formDrafts,
        initPage,
        markPageReady,
        markPageError,
        setSectionMode,
        setSectionError,
        clearSectionError,
        setSavingSection,
        updateFormDraft,
        clearFormDrafts,
        reset,
    }
})
