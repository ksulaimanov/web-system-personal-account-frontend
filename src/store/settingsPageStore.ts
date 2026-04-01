import { defineStore } from 'pinia'
import { ref } from 'vue'

import type {
    SettingsFormDrafts,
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

export const useSettingsPageStore = defineStore('settingsPage', () => {
    const pageState = ref<SettingsPageLoadState>('idle')
    const savingSection = ref<SettingsSection | null>(null)
    const sectionModes = ref<Record<SettingsSection, SettingsSectionMode>>(defaultSectionModes())
    const sectionErrors = ref<Record<SettingsSection, SettingsSectionError>>(defaultSectionErrors())
    const formDrafts = ref<SettingsFormDrafts>(defaultFormDrafts())

    function initPage() {
        pageState.value = 'loading'
        savingSection.value = null
        sectionModes.value = defaultSectionModes()
        sectionErrors.value = defaultSectionErrors()
        formDrafts.value = defaultFormDrafts()
        pageState.value = 'ready'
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
        savingSection.value = null
        sectionModes.value = defaultSectionModes()
        sectionErrors.value = defaultSectionErrors()
        formDrafts.value = defaultFormDrafts()
    }

    return {
        pageState,
        savingSection,
        sectionModes,
        sectionErrors,
        formDrafts,
        initPage,
        setSectionMode,
        setSectionError,
        clearSectionError,
        setSavingSection,
        updateFormDraft,
        clearFormDrafts,
        reset,
    }
})