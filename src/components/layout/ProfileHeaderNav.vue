<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import { LogOut } from 'lucide-vue-next'

export interface HeaderNavTab {
  key: string
  label: string
  icon: Component
}

interface Props {
  title: string
  logoutText: string
  contract: string
  logoutPending?: boolean
  isContractLoading?: boolean
  showTabs?: boolean
  tabs?: HeaderNavTab[]
  activeTab?: string
  navAriaLabel?: string
  hideOnScroll?: boolean
  containerPaddingX?: number
}

const props = withDefaults(defineProps<Props>(), {
  logoutPending: false,
  isContractLoading: false,
  showTabs: false,
  tabs: () => [],
  activeTab: '',
  navAriaLabel: '',
  hideOnScroll: false,
  containerPaddingX: 20,
})

const emit = defineEmits<{
  (e: 'logout'): void
  (e: 'tab-click', tabKey: string): void
}>()

const containerStyle = computed(() => ({
  '--header-container-padding': `${props.containerPaddingX}px`,
}))
</script>

<template>
  <div class="header-wrapper">
    <div class="header-top" :class="{ 'header-top--hidden': hideOnScroll }">
      <div class="container" :style="containerStyle">
        <header class="topbar">
          <div class="brand">
            <img class="logo" src="/logo.svg" alt="" aria-hidden="true" />
            <span class="brand-title">{{ title }}</span>
          </div>

          <div class="top-right">
            <div class="contract">
              <span v-if="isContractLoading" class="contract-skeleton" />
              <template v-else>
                {{ contract }}
              </template>
            </div>

            <button class="logout-btn" type="button" :disabled="logoutPending" @click="emit('logout')">
              <LogOut :size="15" />
              <span class="logout-text">{{ logoutText }}</span>
            </button>
          </div>
        </header>
      </div>
    </div>
  </div>

  <div v-if="showTabs" class="header-tabs" :class="{ 'header-tabs--hidden': hideOnScroll }">
    <div class="container" :style="containerStyle">
      <nav class="tabs" role="tablist" :aria-label="navAriaLabel">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="tab"
          :class="{ 'tab--active': activeTab === tab.key }"
          :aria-selected="activeTab === tab.key"
          @click="emit('tab-click', tab.key)"
        >
          <component :is="tab.icon" :size="15" aria-hidden="true" />
          <span class="tab-text">{{ tab.label }}</span>
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 var(--header-container-padding);
}

.header-top {
  height: 64px;
  transition: transform 0.25s ease;
}

.header-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  background: #fff;
}

.header-tabs {
  background: #fff;
  height: 48px;
  transition: transform 0.25s ease, opacity 0.2s;
}

.header-tabs--hidden {
  transform: translateY(-48px);
  opacity: 0;
  pointer-events: none;
}

.topbar {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 34px;
  height: 34px;
  display: block;
  object-fit: contain;
  transform: translateY(2px);
  flex-shrink: 0;
}

.brand-title {
  font-weight: 600;
  font-size: 17px;
  color: #0f172a;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.contract {
  font-size: 13px;
  color: #64748b;
  min-width: 100px;
  display: flex;
  align-items: center;
}

.contract-skeleton {
  display: inline-block;
  width: 130px;
  height: 14px;
  border-radius: 6px;
  background: linear-gradient(90deg, #eef2f7 25%, #e2e8f0 50%, #eef2f7 75%);
  background-size: 200% 100%;
  animation: shimmer 1.25s linear infinite;
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

:global(html.dark) .contract-skeleton {
  background: linear-gradient(90deg, #2d323a 25%, #3a404a 50%, #2d323a 75%);
  background-size: 200% 100%;
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  padding: 6px 10px;
  border-radius: 8px;
  transition: background 0.15s;
}

.logout-btn:hover:not(:disabled) { background: #f1f5f9; }
.logout-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.tabs {
  display: flex;
  align-items: stretch;
  height: 48px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 0 2px;
}

.tabs::-webkit-scrollbar { display: none; }

.tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 100%;
  padding: 0 18px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  color: #64748b;
  white-space: nowrap;
  position: relative;
  flex-shrink: 0;
  transition: color 0.15s;
}

.tab::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 4px;
  right: 4px;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: transparent;
  transition: background 0.15s;
}

.tab:hover { color: #2563eb; }
.tab:hover::after { background: #bfdbfe; }
.tab--active { color: #2563eb; }
.tab--active::after { background: #2563eb; }

@media (max-width: 768px) {
  .brand-title { display: none; }
  .tab { padding: 0 14px; gap: 5px; font-size: 13px; }
}

@media (max-width: 480px) {
  .logout-text { display: none; }
  .contract { min-width: auto; }
  .tab-text { display: none; }
  .tab { padding: 0 16px; }
}
</style>
