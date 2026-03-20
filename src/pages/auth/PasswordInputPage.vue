<script setup lang="ts">
import PasswordInputCard from '../../components/auth/PasswordInputCard.vue'
</script>

<template>
  <main class="page-wrapper">
    <PasswordInputCard />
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