<script setup lang="ts">
import { Zap, WifiOff } from "lucide-vue-next"
import { useCardStore } from "../../store/cardStore"
import SkeletonBlock from "./SkeletonBlock.vue"

const store = useCardStore()
const emit = defineEmits<{ (e: "change-tariff"): void }>()
</script>

<template>
  <article class="card">

    <template v-if="store.tariffState === 'loading'">
      <div class="card-head">
        <SkeletonBlock width="45px" height="45px" radius="12px" />
        <SkeletonBlock width="120px" height="16px" />
      </div>
      <SkeletonBlock width="160px" height="28px" radius="8px" style="margin-bottom:8px" />
      <SkeletonBlock width="140px" height="13px" style="margin-bottom:20px" />
      <SkeletonBlock width="100%" height="48px" radius="12px" />
    </template>

    <div v-else-if="store.tariffState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>Тариф недоступен</span>
    </div>

    <div v-else-if="!store.tariff" class="block-empty">
      Тариф не подключён
    </div>

    <template v-else>
      <div class="card-head">
        <div class="icon-box icon-box--green">
          <Zap :size="18" />
        </div>
        <div class="card-head-title">Тарифный план</div>
      </div>
      <div class="tariff-title">{{ store.tariff.name }}</div>
      <div class="card-sub">Действует до {{ store.tariff.until }}</div>
      <button class="btn" type="button" @click="emit('change-tariff')">
        Изменить тариф
      </button>
    </template>
  </article>
</template>

<style scoped>

</style>
