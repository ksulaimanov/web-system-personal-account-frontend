<script setup lang="ts">
import { useId } from 'vue'

defineOptions({
  inheritAttrs: false
})

interface Props {
  label?: string
  error?: string
  type?: string
  placeholder?: string
}

withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: ''
})

const model = defineModel<string | number>({ default: '' })

const inputId = useId()
</script>

<template>
  <div class="input-wrapper">
    <label v-if="label" :for="inputId" class="input-label">{{ label }}</label>

    <div class="input-container" :class="{ 'has-error': !!error }">
      <slot name="prefix" />
      <input
          :id="inputId"
          :type="type"
          v-model="model"
          :placeholder="placeholder"
          class="base-input"
          v-bind="$attrs"
      />
      <slot name="suffix" />
    </div>

    <p v-if="error" class="error-text">{{ error }}</p>
  </div>
</template>

<style scoped>
.input-wrapper {
  width: 100%;
}

.input-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--input-label-color, #1e293b);
  text-align: left;
}

.input-container {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  padding: 0 16px;
  border: 1px solid var(--input-border, #dbe3f0);
  border-radius: 12px;
  background: var(--input-surface, #ffffff);
  font-family: inherit;
  font-size: 16px;
  line-height: 1.5;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-container:focus-within {
  border-color: var(--input-focus-border, #2563eb);
  box-shadow: 0 0 0 3px var(--input-focus-ring, rgba(37, 99, 235, 0.12));
}

.input-container.has-error {
  border-color: #ef4444;
}

.base-input {
  width: 100%;
  min-width: 0;
  display: block;
  appearance: none;
  -webkit-appearance: none;
  border: none;
  outline: none;
  background: transparent;
  font: inherit;
  line-height: inherit;
  color: var(--input-foreground, #0f172a);
  padding: 0;
}

.base-input::placeholder {
  color: var(--input-placeholder, #94a3b8);
  opacity: 1;
  line-height: inherit;
}

.error-text {
  margin-top: 8px;
  font-size: 13px;
  color: #ef4444;
  text-align: left;
}
</style>
