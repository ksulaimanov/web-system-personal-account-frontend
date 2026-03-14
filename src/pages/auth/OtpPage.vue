<script setup lang="ts">
import OtpCard from '../../components/auth/OtpCard.vue'

const props = defineProps<{
  channel: 'EMAIL' | 'TELEGRAM'
}>()
</script>

<template>
  <main class="page-wrapper">
    <OtpCard :channel="props.channel" />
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