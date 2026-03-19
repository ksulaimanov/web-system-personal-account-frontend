<script setup lang="ts">
import { WifiOff, ReceiptText } from "lucide-vue-next"
import { useCardStore } from "../../store/cardStore"
import SkeletonBlock from "./SkeletonBlock.vue"

const store = useCardStore()
const emit = defineEmits<{ (e: "go-to-details"): void }>()
</script>

<template>
  <section class="card">
    <div class="section-head">
      <h2 class="section-title">Последние транзакции</h2>
    </div>

    <template v-if="store.transactionsState === 'loading'">
      <div class="table-head">
        <span>Дата</span>
        <span>Описание</span>
        <span class="right">Сумма</span>
      </div>
      <div v-for="n in 4" :key="n" class="row row--skeleton">
        <SkeletonBlock width="90px" height="14px" />
        <SkeletonBlock width="180px" height="14px" />
        <SkeletonBlock width="70px" height="14px" style="margin-left:auto" />
      </div>
    </template>

    <div v-else-if="store.transactionsState === 'error'" class="block-error">
      <WifiOff :size="22" class="err-icon" />
      <span>История транзакций недоступна</span>
    </div>

    <div v-else-if="store.transactions.length === 0" class="block-empty">
      <ReceiptText :size="28" />
      <span>Транзакций пока нет</span>
    </div>

    <template v-else>
      <div class="table-head">
        <span>Дата</span>
        <span>Описание</span>
        <span class="right">Сумма</span>
      </div>
      <div
        v-for="tr in store.transactions"
        :key="tr.id"
        class="row"
      >
        <div class="cell date">{{ tr.date }}</div>
        <div class="cell desc">{{ tr.desc }}</div>
        <div class="cell amount right" :class="tr.amount > 0 ? 'pos' : 'neg'">
          {{ tr.amount > 0 ? `+${tr.amount}` : tr.amount }} ⃀
        </div>
      </div>

      <button class="link-center" type="button" @click="emit('go-to-details')">
        Вся детализация расходов
      </button>
    </template>
  </section>
</template>

<style scoped>

</style>
