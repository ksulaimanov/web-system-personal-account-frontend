<script setup lang="ts">
import { onMounted } from "vue"
import { useThemeStore } from "@/store/themeStore"

const themeStore = useThemeStore()

onMounted(() => {
  themeStore.applyTheme(themeStore.theme)
})
</script>

<template>
  <router-view />
</template>

<style>
</style>