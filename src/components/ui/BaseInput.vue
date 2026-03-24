<script setup lang="ts">
defineOptions({
  inheritAttrs: false
})

interface Props {
  label?: string
  error?: string
  modelValue?: string | number
  type?: string
  placeholder?: string
}

withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  placeholder: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const onInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="input-wrapper">
    <label v-if="label" class="input-label">{{ label }}</label>

    <div class="input-container" :class="{ 'has-error': !!error }">
      <slot name="prefix" />
      <input
          :type="type"
          :value="modelValue"
          :placeholder="placeholder"
          @input="onInput"
          class="base-input"
          v-bind="$attrs"
      />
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
  color: #1e293b;
  text-align: left;
}

.input-container {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  padding: 0 16px;
  border: 1px solid #dbe3f0;
  border-radius: 12px;
  background: #ffffff;
  font-family: inherit;
  font-size: 16px;
  line-height: 1.5;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.input-container:focus-within {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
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
  color: #0f172a;
  padding: 0;
}

.base-input::placeholder {
  color: #94a3b8;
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