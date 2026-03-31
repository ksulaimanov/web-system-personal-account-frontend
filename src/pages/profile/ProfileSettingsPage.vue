<script setup lang="ts">
import { provide } from 'vue'

import LanguageSettings from '@/pages/profile/LanguageSettings.vue'
import { settingsSecurityContextKey } from '@/pages/profile/settingsSecurityContext'
import { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'

const settingsSecurity = useSettingsSecurity()
provide(settingsSecurityContextKey, settingsSecurity)
</script>

<template>
  <div class="profile-settings-page">
    <LanguageSettings />
  </div>
</template>

<style scoped>
.profile-settings-page {
  display: flex;
  flex-direction: column;
}
</style>
