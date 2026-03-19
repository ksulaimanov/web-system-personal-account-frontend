<script setup lang="ts">
import { ArrowRight, WifiOff, PackageOpen } from "lucide-vue-next"
import { useCardStore } from "../../store/cardStore"
import SkeletonBlock from "./SkeletonBlock.vue"

const store = useCardStore()
const emit = defineEmits<{ (e: "go-to-services"): void }>()
</script>

<template>
  <section class="card">
    <div class="section-head">
      <h2 class="section-title">Подключённые услуги</h2>
      <button class="link-btn" type="button" @click="emit('go-to-services')">
        Все услуги <ArrowRight :size="14" style="vertical-align:middle"/>
      </button>
    </div>

    <div v-if="store.servicesState === 'loading'" class="services-grid">
      <div v-for="n in 4" :key="n" class="service-row service-row--skeleton">
        <div>
          <SkeletonBlock width="140px" height="14px" style="margin-bottom:6px" />
          <SkeletonBlock width="100px" height="12px" />
        </div>
        <SkeletonBlock width="46px" height="26px" radius="999px" />
      </div>
    </div>

    <div v-else-if="store.servicesState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>Услуги временно недоступны</span>
    </div>

    <div v-else-if="store.services.length === 0" class="block-empty">
      <PackageOpen :size="28" />
      <span>Нет подключённых услуг</span>
    </div>

    <div v-else class="services-grid">
      <div
        v-for="svc in store.services"
        :key="svc.id"
        class="service-row"
      >
        <div class="service-text">
          <div class="service-name">{{ svc.title }}</div>
          <div class="service-desc">{{ svc.desc }}</div>
        </div>

        <label class="switch">
          <input
            type="checkbox"
            :checked="svc.enabled"
            @change="store.toggleService(svc.id)"
          />
          <span class="slider" aria-hidden="true"></span>
        </label>
      </div>
    </div>
  </section>
</template>

<style scoped>

</style>
