<script setup lang="ts">
import { Lock } from 'lucide-vue-next'
</script>

<template>
  <section class="password-settings" role="region" aria-label="Password settings">
    <div class="card">
      <div class="card-head">
        <div class="card-head-icon card-head-icon--password" aria-hidden="true">
          <Lock :size="22" />
        </div>
        <div class="card-head-text">
          <h2 class="card-head-title">Пароль</h2>
          <p class="card-head-desc">
            Секция подготовки формы установки и смены пароля.
          </p>
        </div>
      </div>

      <div class="card-body">
        <form class="password-form" aria-label="Установка пароля">
          <h3 class="form-title">Установить пароль</h3>

          <label class="field">
            <span class="field-label">Новый пароль</span>
            <input class="field-input" type="password" placeholder="Введите новый пароль" />
          </label>

          <label class="field">
            <span class="field-label">Подтвердите новый пароль</span>
            <input class="field-input" type="password" placeholder="Повторите новый пароль" />
          </label>

          <button class="submit-btn" type="submit" disabled>
            Сохранить пароль
          </button>
        </form>

        <form class="password-form" aria-label="Смена пароля">
          <h3 class="form-title">Сменить пароль</h3>

          <label class="field">
            <span class="field-label">Текущий пароль</span>
            <input class="field-input" type="password" placeholder="Введите текущий пароль" />
          </label>

          <label class="field">
            <span class="field-label">Новый пароль</span>
            <input class="field-input" type="password" placeholder="Введите новый пароль" />
          </label>

          <label class="field">
            <span class="field-label">Подтвердите новый пароль</span>
            <input class="field-input" type="password" placeholder="Повторите новый пароль" />
          </label>

          <button class="submit-btn" type="submit" disabled>
            Обновить пароль
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.password-settings {
  padding: 0;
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
  margin-bottom: 18px;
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

.card-head-icon--password {
  background: #e0f2fe;
  color: #0369a1;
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

.card-body {
  display: grid;
  gap: 16px;
}

.password-form {
  border: 1px dashed #d7deea;
  border-radius: 12px;
  padding: 14px;
  background: #fafcff;
}

.form-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.field {
  display: grid;
  gap: 6px;
}

.field + .field {
  margin-top: 10px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.field-input {
  height: 44px;
  border: 1px solid #dbe3f0;
  border-radius: 10px;
  padding: 0 12px;
  font-size: 14px;
  color: #0f172a;
}

.field-input::placeholder {
  color: #94a3b8;
}

.submit-btn {
  margin-top: 14px;
  height: 44px;
  border: none;
  border-radius: 10px;
  padding: 0 14px;
  font-size: 14px;
  font-weight: 600;
  background: #d9dee7;
  color: #6b7280;
  cursor: not-allowed;
}

.card-body {
  font-size: 14px;
  color: #475569;
}
</style>
