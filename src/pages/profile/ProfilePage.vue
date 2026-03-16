<script setup lang="ts">
import { logout } from "../../services/authApi"
import { ref, computed } from "vue"
import { useAuthStore } from "../../store/authFlowStore"
import { useRouter } from "vue-router"

interface Tab {
  key: string
  label: string
  icon: any
}

const router = useRouter()

const auth = useAuthStore()

const contractNumber = computed(() => auth.phone)

const activeTab = ref("home")

const tabs: Tab[] = [
  { key: "home", label: "Главная", icon: ["far", "house"] },
  { key: "services", label: "Услуги", icon: "sliders" },
  { key: "tickets", label: "Заявки", icon: "file-lines" },
  { key: "details", label: "Детализация", icon: "dollar-sign" },
  { key: "settings", label: "Настройки", icon: "gear" }
]

const onLogout = async () => {
  try {
    await logout()
  } catch {
    // Сессия уже недействительна - тоже выход
  } finally {
    auth.resetSession()
    router.replace("/")
  }
}
</script>

<template>
  <div class="lk">
    
      <div class="headerShell">
        <div class="container">
          <header class="topbar">
            <div class="brand">
              <div class="logo" aria-hidden="true"></div>
              <div class="brandTitle">Личный кабинет</div>
            </div>

            <div class="topRight">
              <div class="contract">{{ contractNumber }}</div>
              <button class="logout" type="button" @click="onLogout">
                <font-awesome-icon icon="right-from-bracket" class="logoutFa" />
                Выход
              </button>
            </div>
          </header>
        </div>
      </div>
      <div class="headerShell">
        <div class="container">
          <nav class="tabs" aria-label="Навигация">
            <button
              v-for="t in tabs"
              :key="t.key"
              type="button"
              class="tab"
              :class="{ active: activeTab === t.key }"
              @click="activeTab = t.key"
            >
              <font-awesome-icon :icon="t.icon" class="tabFa" />
              <span class="tabText">{{ t.label }}</span>
            </button>
          </nav>
        </div>
      </div>
  
    <div class="container">
      
    </div>
  </div>
</template>

<style scoped>
.lk {
  min-height: 100vh;
  background: #f5f7fb;
  color: #0f172a;
  font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
}

.topbar {
  height: 64px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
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
}
.brandTitle {
  font-weight: 600;
  font-size: 18px;
}

.topRight {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #475569;
}
.contract {
  font-size: 13px;
}
.logout {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-weight: 600;
  color: #0f172a;
}
.logoutIcon {
  font-size: 14px;
}

.headerShell {
  width: 100%;
  background: #ffffff;
  border-bottom: 1px solid #e6eaf2;
}

.tabs {
  background: #ffffff;
  display: flex;
  justify-content: left;
  gap: 7px;
  padding: 0 16px;
}
.tab {
  border: none;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 16px 18px;
  border-radius: 10px;
  color: #475569;
  font-weight: 600;
  position: relative;
}

.tabText {
  font-size: 14px;
}

.tab::after {
  content: "";
  position: absolute;
  left: 1px;
  right: 1px;
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: transparent;
}

.tab:hover::after {
  background: #cbd5e1;
}

.tab.active::after {
  background: #155dfc;
}

.tabFa {
  width: 16px;
  height: 16px;
  color: inherit;
}

.tab.active {
  color: #155dfc;
}


@media (max-width: 980px) {
  .gridTop {
    grid-template-columns: 1fr;
  }
  .services {
    grid-template-columns: 1fr;
  }
  .row {
    grid-template-columns: 120px 1fr 120px;
  }
}
</style>