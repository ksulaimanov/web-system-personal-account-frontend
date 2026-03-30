<script setup lang="ts">
withDefaults(
    defineProps<{
      width?: string
      height?: string
      radius?: string
    }>(),
    {
      width: "100%",
      height: "16px",
      radius: "8px",
    },
)
</script>

<template>
  <div
      class="skeleton-block"
      :style="{ width, height, borderRadius: radius }"
      aria-hidden="true"
  />
</template>

<style scoped>
.skeleton-block {
  background: linear-gradient(90deg, var(--muted) 25%, var(--accent) 50%, var(--muted) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  display: block;
  flex-shrink: 0;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>