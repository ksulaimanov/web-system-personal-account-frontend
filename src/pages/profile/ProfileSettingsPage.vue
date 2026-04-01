<script setup lang="ts">
import {onMounted, provide} from 'vue'

import LanguageSettings from "@/pages/profile/LanguageSettings.vue";
import ThemeSettings from "@/pages/profile/ThemeSettings.vue";
import EmailSettings from "@/pages/profile/EmailSettings.vue";
import PasswordSettings from "@/pages/profile/PasswordSettings.vue";
import { settingsSecurityContextKey } from '@/pages/profile/settingsSecurityContext'
import { useSettingsSecurity } from '@/pages/profile/useSettingsSecurity'
import { getLoginMethods } from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore'

const settingsSecurity = useSettingsSecurity()
const authStore = useAuthStore()
provide(settingsSecurityContextKey, settingsSecurity)

onMounted(async () => {
  const phone = authStore.phone.trim()
  if (!phone) {
    return
  }

  try {
    const methods = await getLoginMethods(phone)
    authStore.setLoginMethods({
      telegramSubscribed: methods.telegramSubscribed,
      hasPassword: methods.hasPassword,
    })
  } catch {
    // Keep current auth state if methods request fails.
  }
})
</script>

<template>
  <div class="profile-settings-page">
    <PasswordSettings />
    <EmailSettings />
    <LanguageSettings />
    <ThemeSettings />
  </div>
</template>

<style scoped>
.profile-settings-page {
  display: flex;
  flex-direction: column;
}
</style>
