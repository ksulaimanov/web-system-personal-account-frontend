<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch, defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  House, Sliders, FileText, DollarSign, Settings,
} from 'lucide-vue-next'
import type { Component } from 'vue'

import { ROUTE_NAMES } from '@/app/router/routeNames'
import ProfileHeaderNav from '@/components/layout/ProfileHeaderNav.vue'
import { logout as apiLogout } from '@/services/authApi'
import { useAuthStore } from '@/store/authFlowStore'
import { useDashboardStore } from '@/store/dashboardStore'
import { useSessionStore } from '@/store/sessionStore'

const DashboardPage = defineAsyncComponent(() => import('@/pages/profile/DashboardPage.vue'))
const ProfileSettingsPage = defineAsyncComponent(() => import('@/pages/settings/ProfileSettingsPage.vue'))
const ServicesPage = defineAsyncComponent(() => import('@/pages/profile/ServicesPage.vue'))
const TransactionDetailsPage = defineAsyncComponent(() => import('@/pages/transactions/TransactionDetailsPage.vue'))
const TicketsPage = defineAsyncComponent(
  () => import('@/pages/support/SupportTicketsPage.vue')
)
import type { TicketsPageExposed } from '@/pages/support/SupportTicketsPage.vue'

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
  store.startAutoRefresh()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  store.stopAutoRefresh()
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

watch(
  () => session.isAuthenticated,
  (isAuthenticated) => {
    if (!isAuthenticated) {
      void router.replace({ name: ROUTE_NAMES.LOGIN_PHONE })
    }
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

  await router.replace({ name: ROUTE_NAMES.LOGIN_PHONE })
}
</script>

<template>

  <div class="lk">

    <ProfileHeaderNav
      :title="t('profile.header.title')"
      :logout-text="t('profile.header.logout')"
      :contract="contractNumber"
      :logout-pending="logoutPending"
      :is-contract-loading="store.profileState === 'loading'"
      :show-tabs="true"
      :tabs="tabs"
      :active-tab="activeTab"
      :nav-aria-label="t('profile.navAriaLabel')"
      :hide-on-scroll="isScrollingDown"
      @logout="onLogout"
      @tab-click="onTabClick"
    />

    <div class="container">

      <DashboardPage
          v-if="activeTab === 'home'"
          @tab="onDashboardTab"
      />
      <ServicesPage v-else-if="activeTab === 'services'" />
      <TransactionDetailsPage v-else-if="activeTab === 'details'" />

      <TicketsPage v-else-if="activeTab === 'tickets'" ref="ticketsPageRef" />

      <div
          v-else-if="activeTab === 'settings'"
          class="profile-settings"
          role="tabpanel"
          :aria-label="t('profile.settingsPanelAriaLabel')"
      >
        <ProfileSettingsPage />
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
  padding-top: 64px;
  background: #fbf9fa;
  color: #0f172a;
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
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
  .container { padding: 0 16px; }
  .profile-settings {
    margin: 0 -16px;
    padding-left: 16px;
    padding-right: 16px;
  }
}
</style>
