<template>
  <section class="tickets-shell">
    <div v-if="flow === 'list'" class="tickets-view">
      <div class="tickets-head">
        <h1 class="tickets-title">История заявок</h1>
        <button class="create-btn" type="button" @click="openCreateFlow">
          <Plus :size="20" />
          <span>Подать заявку</span>
        </button>
      </div>

      <div class="tickets-card">
        <div class="filters-grid">
          <label class="field-group">
            <span class="field-label">Статус</span>
            <select v-model="statusFilter" class="field-control" aria-label="Фильтр по статусу">
              <option value="all">Все заявки</option>
              <option value="open">Открыта</option>
              <option value="in_progress">В обработке</option>
              <option value="resolved">Решена</option>
              <option value="closed">Закрыта</option>
            </select>
          </label>

          <label class="field-group">
            <span class="field-label">Дата начала</span>
            <input v-model="startDate" class="field-control" type="date" aria-label="Дата начала" />
          </label>

          <label class="field-group">
            <span class="field-label">Дата окончания</span>
            <input v-model="endDate" class="field-control" type="date" aria-label="Дата окончания" />
          </label>
        </div>

        <div v-if="store.ticketsState === 'loading'" class="list-placeholder">Загрузка заявок...</div>
        <div v-else-if="store.ticketsState === 'error'" class="list-error">Не удалось загрузить историю заявок.</div>
        <div v-else-if="filteredTickets.length === 0" class="list-placeholder">Заявки по выбранным фильтрам не найдены.</div>

        <div v-else class="tickets-list">
          <article
            v-for="(ticket, index) in filteredTickets"
            :key="`${ticket.id}-${index}`"
            class="ticket-item"
          >
            <div class="ticket-main">
              <h3 class="ticket-subject">{{ ticket.title }}</h3>
              <div class="ticket-meta">
                <span class="meta-line">
                  <CalendarDays :size="17" />
                  Создана: {{ formatDisplayDate(ticket.createdAt) }}
                </span>
                <span class="meta-line">
                  <CalendarDays :size="17" />
                  Изменена: {{ formatDisplayDate(ticket.updatedAt || ticket.createdAt) }}
                </span>
              </div>

              <div v-if="ticketRating(ticket) > 0" class="ticket-rating" aria-label="Оценка">
                <span
                  v-for="starIndex in 5"
                  :key="`star-${ticket.id}-${starIndex}`"
                  :class="{ 'star--active': starIndex <= ticketRating(ticket) }"
                >
                  ★
                </span>
              </div>
            </div>

            <div class="ticket-side">
              <span :class="statusClass(ticket.status)">{{ statusText(ticket.status) }}</span>
              <button type="button" class="details-btn">
                <Eye :size="17" />
                Детали
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>

    <div v-else-if="flow === 'category'" class="tickets-view">
      <div class="flow-head">
        <button class="back-icon" type="button" @click="openList" aria-label="Назад">
          <ArrowLeft :size="20" />
        </button>
        <h1 class="tickets-title">Подать заявку</h1>
      </div>

      <div class="topics-card">
        <h2 class="topics-title">Выберите тематику обращения</h2>
        <div class="topics-grid">
          <button
            v-for="topic in TOPIC_OPTIONS"
            :key="topic.issueType"
            type="button"
            class="topic-btn"
            @click="chooseTopic(topic)"
          >
            <span class="topic-name">{{ topic.title }}</span>
            <span class="topic-meta">{{ topic.fieldsCount }} полей для заполнения</span>
          </button>
        </div>
      </div>
    </div>

    <div v-else class="tickets-view">
      <div class="flow-head flow-head--stack">
        <button class="back-icon" type="button" @click="backFromForm" aria-label="Назад">
          <ArrowLeft :size="20" />
        </button>
        <div class="flow-title-box">
          <h1 class="tickets-title">Новая заявка</h1>
          <p class="flow-subtitle">{{ selectedTopic?.title || 'Поддержка' }}</p>
        </div>
      </div>
      
    </div>
  </section>
</template>