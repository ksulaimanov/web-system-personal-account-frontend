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
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 50%, #eef2f7 75%);
  background-size: 200% 100%;
  animation: skeletonShimmer 1.25s linear infinite;
  display: block;
  flex-shrink: 0;
}

@keyframes skeletonShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

:global(html.dark) .skeleton-block {
  background: linear-gradient(90deg, #2d323a 25%, #3a404a 50%, #2d323a 75%);
  background-size: 200% 100%;
}
</style>
