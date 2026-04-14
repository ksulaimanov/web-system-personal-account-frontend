<script setup lang="ts">
import { computed, ref, watch, onUnmounted } from 'vue'
import type { Component } from 'vue'
import { LogOut, Menu, X } from 'lucide-vue-next'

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

const isMobileMenuOpen = ref(false)

const containerStyle = computed(() => ({
  '--header-container-padding': `${props.containerPaddingX}px`,
}))

function toggleMobileMenu() {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

function closeMobileMenu() {
  isMobileMenuOpen.value = false
}

function handleTabClick(tabKey: string) {
  closeMobileMenu()
  emit('tab-click', tabKey)
}

function handleLogout() {
  closeMobileMenu()
  emit('logout')
}

watch(
  () => props.activeTab,
  () => {
    closeMobileMenu()
  },
)

watch(isMobileMenuOpen, (opened) => {
  if (typeof document === 'undefined') return
  document.body.style.overflow = opened ? 'hidden' : ''
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <div class="header-wrapper">
    <div class="header-top">
      <div class="container" :style="containerStyle">
        <header class="topbar">
          <div class="brand">
            <img class="logo" src="/logo.svg" alt="" aria-hidden="true" />
            <span class="brand-title">{{ title }}</span>
          </div>

          <div class="top-right">
            <div class="contract contract--desktop">
              <span v-if="isContractLoading" class="contract-skeleton" />
              <template v-else>
                {{ contract }}
              </template>
            </div>

            <button
              class="logout-btn logout-btn--desktop"
              type="button"
              :disabled="logoutPending"
              @click="handleLogout"
            >
              <LogOut :size="15" />
              <span class="logout-text">{{ logoutText }}</span>
            </button>

            <button
              v-if="showTabs"
              type="button"
              class="burger-btn"
              :aria-expanded="isMobileMenuOpen"
              aria-controls="mobile-nav-menu"
              aria-label="Toggle navigation"
              @click="toggleMobileMenu"
            >
              <X v-if="isMobileMenuOpen" :size="20" />
              <Menu v-else :size="20" />
            </button>
          </div>
        </header>
      </div>
    </div>
  </div>

  <div
    v-if="showTabs"
    class="mobile-menu-overlay"
    :class="{ 'mobile-menu-overlay--open': isMobileMenuOpen }"
    @click="closeMobileMenu"
  />

  <div
    v-if="showTabs"
    id="mobile-nav-menu"
    class="mobile-menu"
    :class="{ 'mobile-menu--open': isMobileMenuOpen }"
  >
    <div class="container mobile-menu__container" :style="containerStyle">
      <div class="mobile-contract">
        <span class="mobile-contract__label">Лицевой счёт</span>
        <span v-if="isContractLoading" class="contract-skeleton mobile-contract__skeleton" />
        <span v-else class="mobile-contract__value">{{ contract }}</span>
      </div>

      <nav class="mobile-nav" :aria-label="navAriaLabel || 'Navigation'">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="mobile-tab"
          :class="{ 'mobile-tab--active': activeTab === tab.key }"
          @click="handleTabClick(tab.key)"
        >
          <component :is="tab.icon" :size="18" aria-hidden="true" />
          <span>{{ tab.label }}</span>
        </button>
      </nav>

      <button
        type="button"
        class="mobile-logout"
        :disabled="logoutPending"
        @click="handleLogout"
      >
        <LogOut :size="18" />
        <span>{{ logoutText }}</span>
      </button>
    </div>
  </div>

  <div
    v-if="showTabs"
    class="header-tabs"
    :class="{ 'header-tabs--hidden': hideOnScroll }"
  >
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

.header-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  background: #fff;
  border-bottom: 1px solid #eef2f7;
}

.header-top {
  height: 64px;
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
  min-width: 0;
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
  min-width: 0;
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

.logout-btn,
.mobile-logout {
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
  transition: background 0.15s ease, color 0.15s ease;
}

.logout-btn:hover:not(:disabled),
.mobile-logout:hover:not(:disabled) {
  background: #f1f5f9;
}

.logout-btn:disabled,
.mobile-logout:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tabs {
  display: flex;
  align-items: stretch;
  height: 48px;
  overflow-x: auto;
  scrollbar-width: none;
  padding: 0 2px;
}

.tabs::-webkit-scrollbar {
  display: none;
}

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

.tab:hover {
  color: #2563eb;
}

.tab:hover::after {
  background: #bfdbfe;
}

.tab--active {
  color: #2563eb;
}

.tab--active::after {
  background: #2563eb;
}

.burger-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #0f172a;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.burger-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.mobile-menu-overlay {
  position: fixed;
  inset: 64px 0 0 0;
  background: rgba(15, 23, 42, 0.28);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
  z-index: 998;
  display: none;
}

.mobile-menu-overlay--open {
  opacity: 1;
  pointer-events: auto;
}

.mobile-menu {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  background: #fff;
  border-top: 1px solid #eef2f7;
  box-shadow: 0 14px 32px rgba(15, 23, 42, 0.08);
  transform: translateY(-12px);
  opacity: 0;
  pointer-events: none;
  transition: transform 0.2s ease, opacity 0.2s ease;
  z-index: 999;
  display: none;
}

.mobile-menu--open {
  transform: translateY(0);
  opacity: 1;
  pointer-events: auto;
}

.mobile-menu__container {
  padding-top: 14px;
  padding-bottom: 16px;
}

.mobile-contract {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 0 14px;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 8px;
}

.mobile-contract__label {
  font-size: 12px;
  color: #94a3b8;
}

.mobile-contract__value {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.mobile-contract__skeleton {
  width: 110px;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-tab {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  border: none;
  background: transparent;
  color: #334155;
  padding: 12px 10px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease;
}

.mobile-tab:hover {
  background: #f8fafc;
}

.mobile-tab--active {
  background: #eff6ff;
  color: #2563eb;
}

.mobile-logout {
  width: 100%;
  justify-content: flex-start;
  margin-top: 10px;
  padding: 12px 10px;
  border-radius: 12px;
  color: #dc2626;
}

.mobile-logout:hover:not(:disabled) {
  background: #fef2f2;
}

@media (max-width: 768px) {
  .brand-title {
    display: none;
  }

  .tab {
    padding: 0 14px;
    gap: 5px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .header-tabs {
    display: none;
  }

  .contract--desktop,
  .logout-btn--desktop {
    display: none;
  }

  .burger-btn {
    display: inline-flex;
  }

  .mobile-menu-overlay {
    display: block;
  }

  .mobile-menu {
    display: block;
  }

  .top-right {
    gap: 10px;
  }

  .brand {
    max-width: calc(100% - 52px);
  }
}
</style>
