<script setup lang="ts">
import { WifiOff } from "lucide-vue-next"
import { useCardStore } from "../../store/cardStore"
import SkeletonBlock from "./SkeletonBlock.vue"

const store = useCardStore()
</script>

<template>
  <article class="card balance-card">
    <template v-if="store.profileState === 'loading'">
      <div class="card-head">
        <SkeletonBlock width="45px" height="45px" radius="12px" />
        <SkeletonBlock width="80px" height="18px" />
      </div>
      <SkeletonBlock width="140px" height="52px" radius="10px" style="margin-bottom:10px" />
      <SkeletonBlock width="180px" height="14px" />
    </template>

    <div v-else-if="store.profileState === 'error'" class="block-error">
      <WifiOff :size="22" />
      <span>Баланс недоступен</span>
    </div>

    <div v-else-if="!store.profile" class="block-empty">
      Нет данных о балансе
    </div>

    <template v-else>
      <div class="card-head">
        <div class="icon-box icon-box--purple">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-credit-card w-5 h-5 text-white"><rect width="20" height="14" x="2" y="5" rx="2"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
        </div>
        <div class="card-head-title">Баланс</div>
      </div>
      <div class="balance-value">
        {{ store.profile.balance }}<span class="som"> ⃀</span>
      </div>
      <div class="balance-hint">Доступно для использования</div>
    </template>
  </article>
</template>



<style scoped>
.balance-card {
  background: linear-gradient(135deg, #c800de 0%, #c6005c 100%);
  border: 1px solid #d946ef;
  border-radius: 18px;
  box-shadow: 0 10px 22px rgba(200, 0, 94, 0.25);
  padding: 24px;
  color: #fff;
  position: relative;
  overflow: hidden;
}

.balance-card::before,
.balance-card::after {
  content: "";
  position: absolute;
  width: 128px;
  height: 128px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.1);
  pointer-events: none;
}
.balance-card::before { top: -64px; right: -64px; }
.balance-card::after  { bottom: -70px; left: -70px; }

.balance-card > * { position: relative; z-index: 1; }

.card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
}

.card-head-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.icon-box--purple {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.18);
  color: #fff;
  flex-shrink: 0;
}

.balance-value {
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  margin-bottom: 10px;
}
.som { font-weight: 700; opacity: 0.9; }
.balance-hint { font-size: 16px; opacity: 0.88; }

.block-error,
.block-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 120px;
  opacity: 0.8;
  font-size: 16px;
  font-weight: 500;
}
</style>
