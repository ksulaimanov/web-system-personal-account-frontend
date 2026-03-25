<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import EmailInputCard from '@/components/auth/EmailInputCard.vue'
import { useAuthStore } from '@/store/authFlowStore'
import { ROUTE_NAMES } from '@/app/router/routeNames'

const auth = useAuthStore()
const router = useRouter()

const shouldShowEmail = computed(() => auth.emailRequired && Boolean(auth.phone))

onMounted(() => {
  if (!shouldShowEmail.value) {
    void router.push({ name: ROUTE_NAMES.LOGIN_PHONE })
  }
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