<script setup lang="ts">
import { Globe } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <section
    class="language-settings"
    role="tabpanel"
    :aria-label="t('settings.language.title')"
  >
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--language" aria-hidden="true">
          <Globe :size="22" />
        </div>
        <div class="card-head-text">
          <h2 id="settings-language-heading" class="card-head-title">
            {{ t('settings.language.title') }}
          </h2>
          <p class="card-head-desc">
            {{ t('settings.language.description') }}
          </p>
        </div>
      </div>

      <div
        class="language-pick-placeholder"
        aria-hidden="true"
      />
    </div>
  </section>
</template>

<style scoped>
.language-settings {
  padding: 0 0 16px;
}

.card {
  background: #fff;
  border: 1px solid #e6eaf2;
  border-radius: 16px;
  padding: 18px;
}

.card-head {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.card-head-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
}

.card-head-icon--language {
  background: #ede9fe;
  color: #7c3aed;
}

.card-head-text {
  min-width: 0;
}

.card-head-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.25;
}

.card-head-desc {
  margin: 0;
  font-size: 14px;
  color: #64748b;
  line-height: 1.35;
}

.language-pick-placeholder {
  margin-top: 18px;
  min-height: 56px;
  border-radius: 12px;
  border: 1px dashed #e2e8f0;
  background: #f8fafc;
}
</style>
