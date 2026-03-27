<script setup lang="ts">
import { onMounted } from "vue"
import { useCardStore } from "@/store/cardStore"

import { useServicesStore } from "@/store/servicesStore"
import BalanceCard from "@/components/card/BalanceCard.vue"
import TariffCard from "@/components/card/TariffCard.vue"
import ActiveTicketsCard from "@/components/card/ActiveTicketsCard.vue"
import ServicesCard from "@/components/card/ServicesCard.vue"
import SupportCard from "@/components/card/SupportCard.vue"
import TransactionsCard from "@/components/card/TransactionsCard.vue"

const store = useCardStore()
const servicesStore = useServicesStore()
const emit = defineEmits<{ (e: "tab", tab: string): void }>()

function onCreateTicket() {
}

function onChangeTariff() {
  emit("tab", "services")
}

onMounted(() => {
  store.initCard()
  servicesStore.initCatalog()
})
</script>

<template>
  <main class="card">
    <section class="grid-top">
      <BalanceCard />
      <TariffCard @change-tariff="onChangeTariff" />
      <ActiveTicketsCard @go-to-support="emit('tab', 'tickets')" />
    </section>

    <ServicesCard @go-to-services="emit('tab', 'services')" />

    <SupportCard
      @create-ticket="onCreateTicket"
      @go-to-support="emit('tab', 'tickets')"
    />

    <TransactionsCard @go-to-details="emit('tab', 'details')" />

    <Teleport to="body">
    </Teleport>
  </main>
</template>

<style scoped>
.card {
  padding-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.grid-top {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

@media (max-width: 980px) {
  .grid-top { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 640px) {
  .grid-top { grid-template-columns: 1fr; }
}
</style>
