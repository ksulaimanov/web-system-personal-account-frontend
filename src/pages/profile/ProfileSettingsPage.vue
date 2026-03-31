<script setup lang="ts">
import { provide } from 'vue'

import EmailSettings from '@/pages/profile/EmailSettings.vue'
import LanguageSettings from '@/pages/profile/LanguageSettings.vue'
import PasswordSettings from '@/pages/profile/PasswordSettings.vue'
import { settingsSecurityContextKey } from '@/pages/profile/settingsSecurityContext'
import { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'

const settingsSecurity = useSettingsSecurity()
provide(settingsSecurityContextKey, settingsSecurity)
</script>

<template>
  <div class="profile-settings-page">
    <PasswordSettings />
    <EmailSettings />
    <LanguageSettings />
  </div>
</template>

<style scoped>
.profile-settings-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
