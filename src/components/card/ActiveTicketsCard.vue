<script setup lang="ts">
import { CircleAlert, WifiOff } from "lucide-vue-next"
import { useCardStore } from "../../store/cardStore"
import SkeletonBlock from "./SkeletonBlock.vue"

const store = useCardStore()
const emit = defineEmits<{ (e: "go-to-support"): void }>()
</script>

<template>
  <article class="card">
    <template v-if="store.ticketsState === 'loading'">
      <div class="card-head">
        <SkeletonBlock width="45px" height="45px" radius="12px" />
        <SkeletonBlock width="130px" height="16px" />
      </div>
      <SkeletonBlock width="60px" height="40px" radius="8px" style="margin-bottom:8px" />
      <SkeletonBlock width="110px" height="13px" style="margin-bottom:20px" />
      <SkeletonBlock width="100%" height="48px" radius="12px" />
    </template>


    <div v-else-if="store.ticketsState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>Заявки недоступны</span>
    </div>

    <template v-else>
      <div class="card-head">
        <div class="icon-box icon-box--orange">
          <CircleAlert :size="18" />
        </div>
        <div class="card-head-title">Активные заявки</div>
      </div>
      <div class="count" :class="{ 'count--zero': store.activeTicketsCount === 0 }">
        {{ store.activeTicketsCount }}
      </div>
      <div class="card-sub">
        {{ store.activeTicketsCount === 0 ? "Нет активных заявок" : "Требуют внимания" }}
      </div>
      <button class="btn" type="button" @click="emit('go-to-support')">
        Перейти в поддержку
      </button>
    </template>
  </article>
</template>

<style scoped>

</style>
