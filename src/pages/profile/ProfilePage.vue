<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  House, Sliders, FileText, DollarSign, Settings, LogOut,
} from 'lucide-vue-next'
import type { Component } from 'vue'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import DashboardPage from '@/pages/profile/DashboardPage.vue'
import ProfileSettingsPage from '@/pages/profile/ProfileSettingsPage.vue'
import ServicesPage from '@/pages/profile/ServicesPage.vue'
import TicketsPage from '@/pages/support/SupportTicketsPage.vue'
import type { TicketsPageExposed } from '@/pages/support/SupportTicketsPage.vue'
import ThemeSettings from '@/pages/profile/ThemeSettings.vue'
import { logout as apiLogout } from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore'
import { useDashboardStore } from '@/store/dashboardStore'
import { useSessionStore } from '@/store/sessionStore'

const router  = useRouter()
const route   = useRoute()
const store   = useDashboardStore()
const session = useSessionStore()
const auth    = useAuthStore()
const ticketsPageRef = ref<TicketsPageExposed | null>(null)
const { t }   = useI18n()
const isScrollingDown = ref(false)

interface Tab { key: string; label: string; icon: Component }

const tabs = computed<Tab[]>(() => [
  { key: 'home',     label: t('profile.tabs.home'),     icon: House      },
  { key: 'services', label: t('profile.tabs.services'), icon: Sliders    },
  { key: 'tickets',  label: t('profile.tabs.tickets'),  icon: FileText   },
  { key: 'details',  label: t('profile.tabs.details'),  icon: DollarSign },
  { key: 'settings', label: t('profile.tabs.settings'), icon: Settings   },
])

const activeTab  = ref<string>('home')
const currentTab = computed(
  () => tabs.value.find((tab) => tab.key === activeTab.value) ?? tabs.value[0],
)
const contractNumber = computed(() => {
  const fromProfile = store.profile?.contractNumber?.trim()

  if (fromProfile && fromProfile !== '—') {
    return fromProfile
  }

  return auth.phone || '—'
})

let lastScroll = 0

function handleScroll() {
  const current = window.scrollY

  if (current > lastScroll && current > 80) {
    isScrollingDown.value = true
  } else {
    isScrollingDown.value = false
  }

  lastScroll = current
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  applyRouteSupportState()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const logoutPending = ref(false)
const allowedTabKeys = new Set(['home', 'services', 'tickets', 'details', 'settings'])

function syncProfileQuery(tab: string, ticketId = '') {
  const currentTab = typeof route.query.tab === 'string' ? route.query.tab : ''
  const currentTicketId = typeof route.query.ticketId === 'string' ? route.query.ticketId : ''
  const nextTicketId = tab === 'tickets' ? ticketId : ''

  if (currentTab === tab && currentTicketId === nextTicketId) return

  const nextQuery: Record<string, string> = { tab }
  if (nextTicketId) {
    nextQuery.ticketId = nextTicketId
  }

  void router.replace({
    name: ROUTE_NAMES.PROFILE,
    query: nextQuery,
  })
}

function onTabClick(tabKey: string) {
  if (tabKey === 'tickets') {
    openTicketsTab('list')
    return
  }

  activeTab.value = tabKey
  syncProfileQuery(tabKey)
}

function onDashboardTab(tabKey: string) {
  if (tabKey === 'tickets') {
    openTicketsTab('list')
    return
  }

  activeTab.value = tabKey
  syncProfileQuery(tabKey)
}


function openTicketsTab(mode: 'list' | 'details' = 'list', ticketId = '') {
  activeTab.value = 'tickets'
  syncProfileQuery('tickets', mode === 'details' ? ticketId : '')

  nextTick(() => {
    if (mode === 'details' && ticketId) {
      ticketsPageRef.value?.openTicketDetails(ticketId)
      return
    }

    ticketsPageRef.value?.openList()
  })
}

function applyRouteSupportState() {
  const tab = typeof route.query.tab === 'string' ? route.query.tab : ''
  const ticketId = typeof route.query.ticketId === 'string' ? route.query.ticketId : ''

  if (!tab) {
    activeTab.value = 'home'
    return
  }

  if (!allowedTabKeys.has(tab)) {
    activeTab.value = 'home'
    return
  }

  if (tab !== 'tickets') {
    activeTab.value = tab
    return
  }

  if (ticketId) {
    openTicketsTab('details', ticketId)
    return
  }

  openTicketsTab('list')
}

watch(
  () => [route.query.tab, route.query.ticketId],
  () => {
    applyRouteSupportState()
  },
)

async function onLogout() {
  if (logoutPending.value) return
  logoutPending.value = true

  try {
    await apiLogout()
  } catch {
  } finally {
    auth.resetSession()
    session.logout()
    logoutPending.value = false
  }

  await router.push({ name: ROUTE_NAMES.LOGIN_PHONE })
}
</script>

<template>
  <div class="lk">

    <div class="header-wrapper">
      <div class="header-top" :class="{ 'header-top--hidden': isScrollingDown }">
        <div class="container">
          <header class="topbar">

            <div class="brand">
              <img src="/logo.svg" alt="" class="logo" aria-hidden="true" />
              <span class="brand-title">{{ t('profile.header.title') }}</span>
            </div>

            <div class="top-right">
              <div class="contract">
                <span v-if="store.profileState === 'loading'" class="contract-skeleton" />
                <template v-else>
                  {{ contractNumber }}
                </template>
              </div>

              <button class="logout-btn" type="button" :disabled="logoutPending" @click="onLogout">
                <LogOut :size="15" />
                <span class="logout-text">{{ t('profile.header.logout') }}</span>
              </button>
            </div>

          </header>
        </div>
      </div>
</div>
      <div class="header-tabs" :class="{ 'header-tabs--hidden': isScrollingDown }">
        <div class="container">
          <nav class="tabs" role="tablist" :aria-label="t('profile.navAriaLabel')">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              type="button"
              role="tab"
              class="tab"
              :class="{ 'tab--active': activeTab === tab.key }"
              :aria-selected="activeTab === tab.key"
              @click="onTabClick(tab.key)"
            >
              <component :is="tab.icon" :size="15" aria-hidden="true" />
              <span class="tab-text">{{ tab.label }}</span>
            </button>
          </nav>
        </div>
      </div>
    
    <div class="container">

      <DashboardPage
        v-if="activeTab === 'home'"
        @tab="onDashboardTab"
      />
      <ServicesPage v-else-if="activeTab === 'services'" />

      <TicketsPage v-else-if="activeTab === 'tickets'" ref="ticketsPageRef" />

      <div
        v-else-if="activeTab === 'settings'"
        class="profile-settings"
        role="tabpanel"
        :aria-label="t('profile.settingsPanelAriaLabel')"
      >
        <ProfileSettingsPage />
        <ThemeSettings />
      </div>

      <div v-else class="stub" role="tabpanel">
        <component :is="currentTab.icon" :size="38" class="stub-icon" />
        <p class="stub-title">{{ currentTab.label }}</p>
        <p class="stub-sub">{{ t('profile.stub.inProgress') }}</p>
      </div>

    </div>
  </div>
</template>

<style scoped>
.lk {
  min-height: 100vh;
  padding-top: 65px;
  background: #fbf9fa;
  color: #0f172a;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
}

.header-shell {
  background: #fff;
  border-bottom: 1px solid #e6eaf2;
  width: 100%;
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
  align-items: flex-start;
  gap: 12px;
}
.logo {
  width: 34px;
  height: 34px;
  display: block;
  object-fit: contain;
  object-position: center;
  flex-shrink: 0;
  margin-top: 2px;
}
.brand-title {
  line-height: 34px;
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
  background: linear-gradient(90deg, #f0f2f5 25%, #e4e8ee 50%, #f0f2f5 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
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
  overflow-x: auto;
  scrollbar-width: none;
  padding: 0 2px;
}
.tabs::-webkit-scrollbar { display: none; }

.tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 16px 18px 14px;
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
  bottom: 0; left: 4px; right: 4px;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: transparent;
  transition: background 0.15s;
}
.tab:hover { color: #2563eb; }
.tab:hover::after { background: #bfdbfe; }
.tab--active { color: #2563eb; }
.tab--active::after { background: #2563eb; }

.profile-settings {
  position: relative;
  z-index: 0;
  padding: 20px 0 40px;
  margin: 0 -24px;
  padding-left: 24px;
  padding-right: 24px;
  min-height: 360px;
}

.profile-settings::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 100vw;
  transform: translateX(-50%);
  background: #f8fafc;
  z-index: -1;
}

.stub {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 380px;
  gap: 12px;
  text-align: center;
  color: #94a3b8;
}
.stub-icon  { opacity: 0.35; }
.stub-title { font-size: 20px; font-weight: 700; color: #64748b; margin: 0; }
.stub-sub   { font-size: 14px; color: #94a3b8; margin: 0; }

@media (max-width: 768px) {
  .brand-title { display: none; }
  .tab { padding: 14px 14px 12px; gap: 5px; font-size: 13px; }
  .container { padding: 0 16px; }
  .profile-settings {
    margin: 0 -16px;
    padding-left: 16px;
    padding-right: 16px;
  }
}
@media (max-width: 480px) {
  .logout-text { display: none; }
  .contract    { min-width: auto; }
  .tab-text    { display: none; }
  .tab         { padding: 14px 16px 12px; }
}
</style>
