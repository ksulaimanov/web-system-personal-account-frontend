<script setup lang="ts">
import { computed } from 'vue'
import EmailInputCard from '../../components/auth/EmailInputCard.vue'
import { useAuthStore } from '../../store/authFlowStore'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

const shouldShowEmail = computed(() => {
  if (!auth.emailRequired) {
    router.push({ name: 'login-phone' })
    return false
  }
  return true
})
</script>

<template>
  <main class="page-wrapper">
    <EmailInputCard v-if="shouldShowEmail" />

    <div v-else class="no-email-required">
      <p>Email не требуется для вашего метода входа</p>
    </div>
  </main>
</template>

<style scoped>
.page-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #eef4ff;
}
</style>