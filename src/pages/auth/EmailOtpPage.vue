<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useAuthStore } from '../../store/auth'
import { maskEmail } from '../../utils/email'

const auth = useAuthStore()

const email = computed(() => auth.email)
const maskedEmail = computed(() => {
  try {
    return maskEmail(email.value)
  } catch (e) {
    console.error('Error in maskEmail:', e)
    return email.value
  }
})
const showConfirmation = ref(true)

onMounted(() => {
  setTimeout(() => {
    showConfirmation.value = false
  }, 3000)
})
</script>

<template>
  <main class="page-wrapper">
    <div class="otp-card">
      <h1>Введите код подтверждения</h1>
      <p class="description">Код отправлен на {{ maskedEmail }}</p>

      <!-- OTP input будет здесь -->
      <p style="color: #999; margin-top: 24px; text-align: center;">
        [OTP шаг - в разработке]
      </p>
    </div>
  </main>
</template>

<style scoped>
.otp-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #eef4ff;
}

.confirmation-message {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #10b981;
  color: white;
  padding: 20px;
  text-align: center;
  animation: slideDown 0.3s ease-out;
  z-index: 100;
}

@keyframes slideDown {
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.success-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.confirmation-message h2 {
  margin: 8px 0;
  color: white;
}

.email-display {
  font-size: 14px;
  opacity: 0.95;
}

.small-text {
  font-size: 12px;
  opacity: 0.8;
  margin-top: 8px;
}

.otp-form {
  width: 100%;
  max-width: 560px;
  background: white;
  padding: 36px 40px;
  border-radius: 24px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  text-align: center;
}

.otp-form h1 {
  font-size: 28px;
  margin-bottom: 24px;
  color: #0f172a;
}
</style>