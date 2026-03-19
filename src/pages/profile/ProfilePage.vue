<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  House,
  Sliders,
  FileText,
  DollarSign,
  Settings,
  LogOut,
} from 'lucide-vue-next'
import { useCardStore } from '../../store/cardStore'
import { useSessionStore } from '../../store/sessionStore'
import { logout as apiLogout } from '../../services/authApi'
import CardPage from './CardPage.vue'

const router = useRouter()
const store = useCardStore()
const session = useSessionStore()

const tabs = [
  { key: 'home',     label: 'Главная',     icon: House      },
  { key: 'services', label: 'Услуги',      icon: Sliders    },
  { key: 'tickets',  label: 'Заявки',      icon: FileText   },
  { key: 'details',  label: 'Детализация', icon: DollarSign },
  { key: 'settings', label: 'Настройки',   icon: Settings   },
]

const activeTab = ref<string>('home')

const currentTab = computed(() => tabs.find((t) => t.key === activeTab.value) ?? tabs[0])

async function onLogout() {
  try {
    await apiLogout()
  } catch {
  }
  session.logout()
  router.push('/')
}
</script>

<template>
  <div class="lk">

    <div class="header-shell">
      <div class="container">
        <header class="topbar">
          <div class="brand">
            <div class="logo" aria-hidden="true"></div>
            <div class="brand-title">Личный кабинет</div>
          </div>

          <div class="top-right">
            <div class="contract">
              <span v-if="store.profileState === 'loading'" class="contract-skeleton" />
              <template v-else>
                {{ store.profile?.contractNumber ?? '+996500100200' }}
              </template>
            </div>

            <button class="logout-btn" type="button" @click="onLogout">
              <LogOut :size="15" />
              <span class="logout-text">Выход</span>
            </button>
          </div>
        </header>
      </div>
    </div>

    <div class="header-shell header-shell--tabs">
      <div class="container">
        <nav class="tabs" aria-label="Навигация по разделам">
          <button
            v-for="t in tabs"
            :key="t.key"
            type="button"
            class="tab"
            :class="{ active: activeTab === t.key }"
            @click="activeTab = t.key"
          >
            <component :is="t.icon" :size="15" class="tab-icon" />
            <span class="tab-text">{{ t.label }}</span>
          </button>
        </nav>
      </div>
    </div>

    <div class="container">
      <CardPage
        v-if="activeTab === 'home'"
        @tab="activeTab = $event"
      />

      <div v-else class="stub">
        <component :is="currentTab.icon" :size="40" class="stub-icon" />
        <p class="stub-title">{{ currentTab.label }}</p>
        <p class="stub-sub">Раздел находится в разработке</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lk {
  min-height: 100vh;
  background: #f5f7fb;
  color: #0f172a;
}

.header-shell {
  width: 100%;
  background: #ffffff;
  border-bottom: 1px solid #e6eaf2;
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
  border-radius: 8px;
  background: #2563eb;
  flex-shrink: 0;
}
.brand-title {
  font-weight: 600;
  font-size: 18px;
}

.top-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.contract {
  font-size: 13px;
  color: #475569;
  min-width: 120px;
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
  font-weight: 600;
  font-size: 14px;
  color: #0f172a;
  padding: 6px 10px;
  border-radius: 8px;
  transition: background 0.15s;
}
.logout-btn:hover { background: #f1f5f9; }

.tabs {
  display: flex;
  align-items: stretch;
  gap: 2px;
  padding: 0 4px;
  overflow-x: auto;
  scrollbar-width: none;
}
.tabs::-webkit-scrollbar { display: none; }

.tab {
  border: none;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 16px 16px 14px;
  color: #475569;
  font-size: 16px;
  position: relative;
  white-space: nowrap;
  transition: color 0.15s;
  flex-shrink: 0;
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
.tab:hover { color: #155dfc; }
.tab:hover::after { background: #cbd5e1; }
.tab.active { color: #155dfc; }
.tab.active::after { background: #155dfc; }

.stub {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 360px;
  color: #94a3b8;
  text-align: center;
}
.stub-icon { opacity: 0.35; color: #94a3b8; }
.stub-title { font-size: 20px; font-weight: 700; color: #64748b; margin: 0; }
.stub-sub   { font-size: 14px; color: #94a3b8; margin: 0; }

@media (max-width: 768px) {
  .brand-title { display: none; }
  .tab { padding: 14px 12px 12px; gap: 5px; font-size: 13px; }
}
@media (max-width: 480px) {
  .logout-text { display: none; }
  .contract { min-width: auto; }
  .container { padding: 0 12px; }
  .tab-text { display: none; }
  .tab { padding: 14px 14px 12px; }
}
</style>
