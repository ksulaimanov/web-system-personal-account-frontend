<script setup lang="ts">
import { computed, ref } from 'vue'
import { KeyRound, Mail } from 'lucide-vue-next'
import BaseInput from '@/components/ui/BaseInput.vue'

type EmailStep = 'start' | 'otp'

const step = ref<EmailStep>('start')
const currentPassword = ref('')
const newEmail = ref('')
const otp = ref('')

const stepTitle = computed(() =>
  step.value === 'start'
    ? 'Смена email'
    : 'Подтверждение email',
)
</script>

<template>
  <section class="email-settings" role="region" aria-label="Email settings">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--email" aria-hidden="true">
          <Mail :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">Email</h2>
          <p class="card-head-desc">
            Управление адресом электронной почты с подтверждением по OTP.
          </p>
        </div>
      </div>

      <div class="card-body">
        <div class="step-switch" aria-label="Email step">
          <button
            class="step-btn"
            :class="{ 'step-btn--active': step === 'start' }"
            type="button"
            :aria-pressed="step === 'start'"
            @click="step = 'start'"
          >
            Шаг 1
          </button>
          <button
            class="step-btn"
            :class="{ 'step-btn--active': step === 'otp' }"
            type="button"
            :aria-pressed="step === 'otp'"
            @click="step = 'otp'"
          >
            Шаг 2
          </button>
        </div>

        <form v-if="step === 'start'" class="email-form" aria-label="Email change start" @submit.prevent>
          <h3 class="form-title">{{ stepTitle }}</h3>

          <BaseInput
            v-model="currentPassword"
            label="Текущий пароль"
            type="password"
            placeholder="Введите текущий пароль"
            autocomplete="current-password"
          >
            <template #prefix>
              <KeyRound :size="16" class="field-icon" />
            </template>
          </BaseInput>

          <BaseInput
            v-model="newEmail"
            label="Новый email"
            type="email"
            placeholder="example@mail.com"
            autocomplete="email"
          >
            <template #prefix>
              <Mail :size="16" class="field-icon" />
            </template>
          </BaseInput>

          <button class="submit-btn" type="submit" disabled>
            Продолжить
          </button>
        </form>

        <form v-else class="email-form" aria-label="Email OTP confirm" @submit.prevent>
          <h3 class="form-title">{{ stepTitle }}</h3>

          <BaseInput
            v-model="otp"
            label="Код подтверждения"
            type="text"
            placeholder="000000"
            inputmode="numeric"
            maxlength="6"
          >
            <template #prefix>
              <Mail :size="16" class="field-icon" />
            </template>
          </BaseInput>

          <button class="submit-btn" type="submit" disabled>
            Подтвердить email
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.email-settings {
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

.card-head-icon--email {
  background: #dcfce7;
  color: #166534;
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
}

.step-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.step-btn {
  height: 38px;
  border: 1px solid #dbe3f0;
  border-radius: 10px;
  background: #fff;
  color: #475569;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.step-btn--active {
  border-color: #2563eb;
  background: #eff6ff;
  color: #1d4ed8;
}

.email-form {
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

.field-icon {
  color: #94a3b8;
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
  cursor: not-allowed;
}
</style>
