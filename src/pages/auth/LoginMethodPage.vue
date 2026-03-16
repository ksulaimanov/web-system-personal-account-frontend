<script setup lang="ts">
import LoginMethodCard from '../../components/auth/LoginMethodCard.vue'
</script>

<template>
  <main class="page-wrapper">
    <LoginMethodCard />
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