<script setup lang="ts">
import { CheckCircle, AlertCircle } from 'lucide-vue-next'
import type { SectionFeedbackState } from '@/pages/profile/useSettingsFeedback'

interface Props {
  state: SectionFeedbackState
  successMessage?: string | null
  sectionError?: string | null
}

withDefaults(defineProps<Props>(), {
  successMessage: null,
  sectionError: null,
})
</script>

<template>
  <Transition name="feedback-slide">
    <div
        v-if="state === 'success' && successMessage"
        class="section-feedback section-feedback--success"
        role="status"
        aria-live="polite"
    >
      <CheckCircle class="section-feedback__icon" :size="16" aria-hidden="true" />
      <span class="section-feedback__text">{{ successMessage }}</span>
    </div>
  </Transition>

  <Transition name="feedback-slide">
    <div
        v-if="state === 'error' && sectionError"
        class="section-feedback section-feedback--error"
        role="alert"
        aria-live="assertive"
    >
      <AlertCircle class="section-feedback__icon" :size="16" aria-hidden="true" />
      <span class="section-feedback__text">{{ sectionError }}</span>
    </div>
  </Transition>
</template>

<style scoped>
.section-feedback {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.4;
  font-weight: 500;
}

.section-feedback--success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #15803d;
}

.section-feedback--error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
}

.section-feedback__icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.section-feedback__text {
  min-width: 0;
}

/* Transition */
.feedback-slide-enter-active,
.feedback-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.feedback-slide-enter-from,
.feedback-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* Dark mode */
html.dark .section-feedback--success {
  background: rgba(21, 128, 61, 0.12);
  border-color: rgba(21, 128, 61, 0.3);
  color: #4ade80;
}

html.dark .section-feedback--error {
  background: rgba(220, 38, 38, 0.1);
  border-color: rgba(220, 38, 38, 0.3);
  color: #f87171;
}
</style>