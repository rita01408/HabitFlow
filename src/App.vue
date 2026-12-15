<script setup>
import { computed, onUnmounted, ref } from 'vue'
import AddHabitModal from './components/AddHabitModal.vue'
import HabitCard from './components/HabitCard.vue'

const STORAGE_KEY = 'habitflow.habits'
const HABIT_CATEGORIES = ['学习', '运动', '生活']

function getLocalDateString(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

const todayDate = ref(getLocalDateString())
const currentDate = computed(() =>
  new Intl.DateTimeFormat('zh-CN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${todayDate.value}T00:00:00`)),
)

function isDateString(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isHabitRecord(habit) {
  return (
    habit !== null &&
    typeof habit === 'object' &&
    !Array.isArray(habit) &&
    typeof habit.id === 'string' &&
    habit.id.length > 0 &&
    typeof habit.name === 'string' &&
    habit.name.trim().length > 0 &&
    typeof habit.description === 'string' &&
    HABIT_CATEGORIES.includes(habit.category) &&
    isDateString(habit.createdAt) &&
    Array.isArray(habit.checkIns) &&
    habit.checkIns.every(isDateString) &&
    new Set(habit.checkIns).size === habit.checkIns.length
  )
}

function loadHabits() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === null) {
      return { habits: [], ready: true, error: '' }
    }

    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed) || !parsed.every(isHabitRecord)) {
      throw new Error('Stored habit data does not match the expected format.')
    }

    const ids = new Set(parsed.map((habit) => habit.id))
    if (ids.size !== parsed.length) {
      throw new Error('Stored habit data contains duplicate IDs.')
    }

    return {
      habits: parsed.map((habit) => ({
        id: habit.id,
        name: habit.name.trim(),
        description: habit.description,
        category: habit.category,
        createdAt: habit.createdAt,
        checkIns: [...habit.checkIns],
      })),
      ready: true,
      error: '',
    }
  } catch (error) {
    console.error('HabitFlow 无法读取 LocalStorage 中的习惯数据。', error)
    return {
      habits: [],
      ready: false,
      error: '无法读取本地习惯数据，当前不会覆盖已有数据。请检查浏览器存储后刷新页面。',
    }
  }
}

const savedData = loadHabits()
const categories = ['全部', '学习', '运动', '生活']
const activeCategory = ref('全部')
const habits = ref(savedData.habits)
const storageReady = ref(savedData.ready)
const storageError = ref(savedData.error)

const visibleHabits = computed(() => {
  if (activeCategory.value === '全部') return habits.value
  return habits.value.filter((habit) => habit.category === activeCategory.value)
})

const todayCheckInCount = computed(
  () =>
    habits.value.filter((habit) => habit.checkIns.includes(todayDate.value))
      .length,
)

const activeView = ref('today')
const historyDate = ref('')
const historyRecords = computed(() =>
  habits.value
    .flatMap((habit) =>
      habit.checkIns.map((date) => ({
        date,
        habitId: habit.id,
        habitName: habit.name,
        category: habit.category,
      })),
    )
    .sort(
      (first, second) =>
        second.date.localeCompare(first.date) ||
        first.habitName.localeCompare(second.habitName),
    ),
)
const visibleHistoryRecords = computed(() =>
  historyDate.value
    ? historyRecords.value.filter((record) => record.date === historyDate.value)
    : historyRecords.value,
)

function formatHistoryDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(year, month - 1, day))
}

function addLocalDays(dateString, amount) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + amount)
  return getLocalDateString(date)
}

function getCalendarDayNumber(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000)
}

function getExpectedDayCount(startDate, endDate) {
  if (startDate > endDate) return 0
  return getCalendarDayNumber(endDate) - getCalendarDayNumber(startDate) + 1
}

function formatPercent(value) {
  return value === null ? '—' : `${value}%`
}

function getMondayDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const daysSinceMonday = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - daysSinceMonday)
  return getLocalDateString(date)
}

const totalCheckInCount = computed(() =>
  habits.value.reduce((total, habit) => total + habit.checkIns.length, 0),
)

const checkInDates = computed(
  () => new Set(habits.value.flatMap((habit) => habit.checkIns)),
)

const currentStreakDays = computed(() => {
  const dates = checkInDates.value
  let date = dates.has(todayDate.value)
    ? todayDate.value
    : addLocalDays(todayDate.value, -1)

  if (!dates.has(date)) return 0

  let streak = 0
  while (dates.has(date)) {
    streak += 1
    date = addLocalDays(date, -1)
  }
  return streak
})

const habitCompletionStats = computed(() =>
  habits.value.map((habit) => {
    const expectedDays = getExpectedDayCount(habit.createdAt, todayDate.value)
    const completedDays = habit.checkIns.filter(
      (date) => date >= habit.createdAt && date <= todayDate.value,
    ).length

    return {
      id: habit.id,
      name: habit.name,
      category: habit.category,
      expectedDays,
      completedDays,
      rate:
        expectedDays > 0
          ? Math.round((completedDays / expectedDays) * 100)
          : null,
    }
  }),
)

const totalExpectedDays = computed(() =>
  habitCompletionStats.value.reduce(
    (total, habit) => total + habit.expectedDays,
    0,
  ),
)

const totalEligibleCheckIns = computed(() =>
  habitCompletionStats.value.reduce(
    (total, habit) => total + habit.completedDays,
    0,
  ),
)

const overallCompletionRate = computed(() =>
  totalExpectedDays.value > 0
    ? Math.round((totalEligibleCheckIns.value / totalExpectedDays.value) * 100)
    : null,
)

const weeklyDayStats = computed(() => {
  const monday = getMondayDate(todayDate.value)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addLocalDays(monday, index)
    const [year, month, day] = date.split('-').map(Number)

    return {
      date,
      weekday: new Intl.DateTimeFormat('zh-CN', {
        weekday: 'short',
      }).format(new Date(year, month - 1, day)),
      dayOfMonth: day,
      count: habits.value.reduce(
        (total, habit) => total + Number(habit.checkIns.includes(date)),
        0,
      ),
      isToday: date === todayDate.value,
    }
  })

  const maxCount = Math.max(0, ...days.map((day) => day.count))
  return days.map((day) => ({
    ...day,
    barHeight: maxCount ? Math.round((day.count / maxCount) * 100) : 0,
  }))
})

const weeklyCheckInCount = computed(() =>
  weeklyDayStats.value.reduce((total, day) => total + day.count, 0),
)

const overviewCards = computed(() => [
  {
    label: '今日已完成',
    value: String(todayCheckInCount.value).padStart(2, '0'),
    detail: `/ ${String(habits.value.length).padStart(2, '0')} 个习惯`,
    icon: '✓',
    tone: 'mint',
  },
  {
    label: '习惯总数',
    value: String(habits.value.length).padStart(2, '0'),
    detail: '个习惯',
    icon: '◷',
    tone: 'peach',
  },
  {
    label: '连续打卡',
    value: String(currentStreakDays.value).padStart(2, '0'),
    detail: '天，继续保持',
    icon: '✦',
    tone: 'lilac',
  },
])

const isHabitModalOpen = ref(false)
const editingHabit = ref(null)
const toastMessage = ref('')
let toastTimeout

function showToast(message) {
  toastMessage.value = message
  window.clearTimeout(toastTimeout)
  toastTimeout = window.setTimeout(() => {
    toastMessage.value = ''
  }, 2800)
}

function persistHabits(nextHabits) {
  if (!storageReady.value) return false

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHabits))
  } catch (error) {
    console.error('HabitFlow 无法保存习惯数据到 LocalStorage。', error)
    storageError.value = '保存失败，习惯数据尚未更新。请检查浏览器存储空间或权限后重试。'
    return false
  }

  habits.value = nextHabits
  storageError.value = ''
  return true
}

function createHabitId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  )
}

function openAddHabit() {
  editingHabit.value = null
  isHabitModalOpen.value = true
}

function openEditHabit(habit) {
  if (!storageReady.value) return
  editingHabit.value = habit
  isHabitModalOpen.value = true
}

function closeHabitModal() {
  isHabitModalOpen.value = false
  editingHabit.value = null
}

function saveHabit(formData) {
  const habitBeingEdited = editingHabit.value
  let nextHabits

  if (habitBeingEdited) {
    if (!habits.value.some((habit) => habit.id === habitBeingEdited.id)) {
      storageError.value = '要编辑的习惯已不存在，请刷新页面后重试。'
      return
    }

    nextHabits = habits.value.map((habit) =>
      habit.id === habitBeingEdited.id
        ? { ...habit, ...formData, checkIns: [...habit.checkIns] }
        : habit,
    )
  } else {
    nextHabits = [
      {
        id: createHabitId(),
        ...formData,
        checkIns: [],
      },
      ...habits.value,
    ]
  }

  if (!persistHabits(nextHabits)) return

  closeHabitModal()
  showToast(habitBeingEdited ? '习惯已更新。' : '习惯已添加。')
}

function deleteHabit(habit) {
  const confirmed = window.confirm(
    `确定删除“${habit.name}”吗？该习惯关联的打卡记录也会一并删除。`,
  )
  if (!confirmed) return

  const nextHabits = habits.value.filter((item) => item.id !== habit.id)
  if (persistHabits(nextHabits)) {
    showToast('习惯及其关联的打卡记录已删除。')
  }
}

function toggleTodayCheckIn(habitId) {
  todayDate.value = getLocalDateString()
  const habit = habits.value.find((item) => item.id === habitId)
  if (!habit) return

  const alreadyCheckedIn = habit.checkIns.includes(todayDate.value)
  const nextHabits = habits.value.map((item) => {
    if (item.id !== habitId) return item

    return {
      ...item,
      checkIns: alreadyCheckedIn
        ? item.checkIns.filter((date) => date !== todayDate.value)
        : [...item.checkIns, todayDate.value],
    }
  })

  if (persistHabits(nextHabits)) {
    showToast(alreadyCheckedIn ? '已取消今天的打卡。' : '今天打卡成功。')
  }
}

const dayRefreshInterval = window.setInterval(() => {
  todayDate.value = getLocalDateString()
}, 60_000)

onUnmounted(() => {
  window.clearTimeout(toastTimeout)
  window.clearInterval(dayRefreshInterval)
})

const navigationItems = [
  { id: 'today', label: '今日', icon: '⌂', disabled: false },
  { id: 'history', label: '历史', icon: '▦', disabled: false },
  { id: 'stats', label: '统计', icon: '▥', disabled: false },
  { id: 'settings', label: '设置', icon: '⚙', disabled: true },
]
</script>

<template>
  <div class="page-shell">
    <header class="topbar">
      <a class="brand" href="#today" aria-label="HabitFlow 首页">
        <span class="brand-mark" aria-hidden="true">h</span>
        <span>Habit<span class="brand-accent">Flow</span></span>
      </a>
      <div class="date-chip">
        <span class="date-chip__icon" aria-hidden="true">☼</span>
        <span>{{ currentDate }}</span>
      </div>
    </header>

    <main id="today" class="dashboard">
      <div v-if="storageError" class="storage-alert" role="alert">
        {{ storageError }}
      </div>

      <section
        v-if="activeView === 'today'"
        class="welcome-panel"
        aria-labelledby="welcome-title"
      >
        <div class="welcome-copy">
          <p class="eyebrow">从小小的坚持开始</p>
          <h1 id="welcome-title">欢迎回来，今天也为自己留一点时间。</h1>
          <p class="welcome-subtitle">每一次完成，都是在靠近更好的自己。</p>
        </div>
        <div class="welcome-art" aria-hidden="true">
          <span class="welcome-art__sun"></span>
          <span class="welcome-art__leaf welcome-art__leaf--one">✳</span>
          <span class="welcome-art__leaf welcome-art__leaf--two">✦</span>
          <span class="welcome-art__stem"></span>
        </div>
      </section>

      <section
        v-if="activeView === 'today'"
        class="overview-section"
        aria-labelledby="overview-title"
      >
        <div class="section-heading section-heading--compact">
          <div>
            <p class="eyebrow">保持步伐，不必着急</p>
            <h2 id="overview-title">今日概览</h2>
          </div>
        </div>

        <div class="overview-grid">
          <article
            v-for="card in overviewCards"
            :key="card.label"
            class="overview-card"
          >
            <div class="overview-card__top">
              <span class="overview-card__label">{{ card.label }}</span>
              <span
                class="overview-card__icon"
                :class="`overview-card__icon--${card.tone}`"
                aria-hidden="true"
              >
                {{ card.icon }}
              </span>
            </div>
            <div class="overview-card__value-row">
              <strong>{{ card.value }}</strong>
              <span>{{ card.detail }}</span>
            </div>
          </article>
        </div>
      </section>

      <section
        v-if="activeView === 'today'"
        class="habits-section"
        aria-labelledby="habits-title"
      >
        <div class="section-heading habits-heading">
          <div>
            <p class="eyebrow">一步一步，积累改变</p>
            <h2 id="habits-title">我的习惯</h2>
          </div>
          <button
            class="button button--primary add-button"
            type="button"
            :disabled="!storageReady"
            @click="openAddHabit"
          >
            <span aria-hidden="true">＋</span>
            添加习惯
          </button>
        </div>

        <div class="habit-toolbar">
          <div class="category-filters" role="group" aria-label="按分类筛选习惯">
            <button
              v-for="category in categories"
              :key="category"
              class="filter-chip"
              :class="{ 'filter-chip--active': activeCategory === category }"
              type="button"
              :aria-pressed="activeCategory === category"
              @click="activeCategory = category"
            >
              {{ category }}
            </button>
          </div>
          <p class="habit-count">{{ visibleHabits.length }} 个习惯</p>
        </div>

        <div v-if="!storageReady" class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">⚠️</span>
          <p>习惯数据未能加载</p>
        </div>
        <div v-else-if="visibleHabits.length" class="habit-list">
          <HabitCard
            v-for="habit in visibleHabits"
            :key="habit.id"
            :habit="habit"
            :disabled="!storageReady"
            :checked-today="habit.checkIns.includes(todayDate)"
            @edit="openEditHabit(habit)"
            @delete="deleteHabit(habit)"
            @toggle-check-in="toggleTodayCheckIn(habit.id)"
          />
        </div>
        <div v-else class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">🌱</span>
          <p>{{ habits.length ? '这个分类还没有习惯' : '还没有添加习惯' }}</p>
          <button
            class="text-button"
            type="button"
            :disabled="!storageReady"
            @click="openAddHabit"
          >
            {{ habits.length ? '添加到这个分类' : '添加第一个习惯' }}
          </button>
        </div>
      </section>

      <p v-if="activeView === 'today'" class="preview-note">
        历史记录与统计由本地打卡数据生成；每日提醒功能暂未开放。
      </p>

      <section
        v-if="activeView === 'history'"
        class="history-page"
        aria-labelledby="history-title"
      >
        <div class="section-heading history-heading">
          <div>
            <p class="eyebrow">回顾每一天的坚持</p>
            <h2 id="history-title">历史打卡</h2>
          </div>
          <p class="history-count">{{ visibleHistoryRecords.length }} 条记录</p>
        </div>

        <div class="history-toolbar">
          <label class="history-date-control">
            <span>选择日期</span>
            <input v-model="historyDate" type="date" :max="todayDate" />
          </label>
          <button
            v-if="historyDate"
            class="text-button history-clear"
            type="button"
            @click="historyDate = ''"
          >
            查看全部日期
          </button>
        </div>

        <div v-if="!storageReady" class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">⚠️</span>
          <p>习惯数据未能加载</p>
        </div>
        <div v-else-if="visibleHistoryRecords.length" class="history-list">
          <article
            v-for="record in visibleHistoryRecords"
            :key="`${record.habitId}-${record.date}`"
            class="history-record"
          >
            <span class="history-record__icon" aria-hidden="true">✓</span>
            <div class="history-record__content">
              <time class="history-record__date" :datetime="record.date">
                {{ formatHistoryDate(record.date) }}
              </time>
              <h3>{{ record.habitName }}</h3>
            </div>
            <span
              class="category-tag"
              :class="`category-tag--${record.category}`"
            >
              {{ record.category }}
            </span>
          </article>
        </div>
        <div v-else class="empty-state history-empty">
          <span class="empty-state__icon" aria-hidden="true">🗓️</span>
          <p>
            {{
              historyRecords.length
                ? '所选日期暂无打卡记录'
                : '还没有历史打卡记录'
            }}
          </p>
          <span class="history-empty__hint">
            {{
              historyRecords.length
                ? '选择其他日期，或查看全部日期。'
                : '完成每日打卡后，记录会显示在这里。'
            }}
          </span>
          <button
            v-if="historyDate && historyRecords.length"
            class="text-button"
            type="button"
            @click="historyDate = ''"
          >
            查看全部日期
          </button>
        </div>
      </section>

      <section
        v-if="activeView === 'stats'"
        class="stats-page"
        aria-labelledby="stats-title"
      >
        <div class="section-heading stats-heading">
          <div>
            <p class="eyebrow">看见日常坚持的积累</p>
            <h2 id="stats-title">数据统计</h2>
          </div>
          <p class="stats-heading__note">按自然日统计，不设置每周目标</p>
        </div>

        <div class="stats-summary-grid">
          <article class="stats-summary-card">
            <div class="stats-summary-card__top">
              <span class="stats-summary-card__label">累计打卡次数</span>
              <span
                class="stats-summary-card__icon stats-summary-card__icon--mint"
                aria-hidden="true"
              >
                ✓
              </span>
            </div>
            <strong class="stats-summary-card__value">
              {{ totalCheckInCount }}
            </strong>
            <p class="stats-summary-card__detail">所有习惯的有效打卡记录</p>
          </article>

          <article class="stats-summary-card">
            <div class="stats-summary-card__top">
              <span class="stats-summary-card__label">连续打卡天数</span>
              <span
                class="stats-summary-card__icon stats-summary-card__icon--lilac"
                aria-hidden="true"
              >
                ✦
              </span>
            </div>
            <strong class="stats-summary-card__value">
              {{ currentStreakDays }}
            </strong>
            <p class="stats-summary-card__detail">
              {{ currentStreakDays ? '天连续有打卡' : '暂无连续打卡' }}
            </p>
          </article>

          <article class="stats-summary-card">
            <div class="stats-summary-card__top">
              <span class="stats-summary-card__label">总体完成率</span>
              <span
                class="stats-summary-card__icon stats-summary-card__icon--peach"
                aria-hidden="true"
              >
                %
              </span>
            </div>
            <strong class="stats-summary-card__value">
              {{ formatPercent(overallCompletionRate) }}
            </strong>
            <p class="stats-summary-card__detail">
              有效打卡次数 / 应打卡天数
            </p>
          </article>
        </div>

        <section class="stats-panel" aria-labelledby="weekly-title">
          <div class="stats-panel__heading">
            <div>
              <p class="eyebrow">周一至周日</p>
              <h3 id="weekly-title">本周打卡情况</h3>
            </div>
            <div class="weekly-total">
              <strong>{{ weeklyCheckInCount }}</strong>
              <span>次</span>
            </div>
          </div>

          <p v-if="weeklyCheckInCount === 0" class="stats-empty-note">
            本周还没有打卡记录，完成打卡后会显示在这里。
          </p>

          <div class="weekly-chart" role="list" aria-label="本周每天打卡次数">
            <div
              v-for="day in weeklyDayStats"
              :key="day.date"
              class="weekly-day"
              :class="{ 'weekly-day--today': day.isToday }"
              role="listitem"
              :aria-label="day.date + '：' + day.count + ' 次'"
            >
              <span class="weekly-day__count">{{ day.count }}</span>
              <div class="weekly-day__track" aria-hidden="true">
                <span
                  class="weekly-day__bar"
                  :style="{ height: `${day.barHeight}%` }"
                ></span>
              </div>
              <span class="weekly-day__date">{{ day.dayOfMonth }}</span>
              <span class="weekly-day__weekday">{{ day.weekday }}</span>
            </div>
          </div>
        </section>

        <section class="stats-panel" aria-labelledby="completion-title">
          <div class="stats-panel__heading">
            <div>
              <p class="eyebrow">创建日期至今天</p>
              <h3 id="completion-title">各习惯完成率</h3>
            </div>
          </div>

          <div v-if="habitCompletionStats.length" class="completion-list">
            <article
              v-for="habit in habitCompletionStats"
              :key="habit.id"
              class="completion-item"
            >
              <div class="completion-item__heading">
                <div class="completion-item__name">
                  <h4>{{ habit.name }}</h4>
                  <span
                    class="category-tag"
                    :class="`category-tag--${habit.category}`"
                  >
                    {{ habit.category }}
                  </span>
                </div>
                <strong>{{ formatPercent(habit.rate) }}</strong>
              </div>
              <div
                class="completion-item__progress"
                role="progressbar"
                :aria-label="habit.name + '完成率'"
                :aria-valuenow="habit.rate === null ? 0 : habit.rate"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <span
                  :style="{
                    width: `${habit.rate === null ? 0 : habit.rate}%`,
                  }"
                ></span>
              </div>
              <p class="completion-item__count">
                {{ habit.completedDays }} / {{ habit.expectedDays }} 天
              </p>
            </article>
          </div>
          <div v-else class="stats-empty-note">
            还没有习惯。添加习惯并开始打卡后，这里会显示完成率。
          </div>
        </section>
      </section>
    </main>

    <nav class="bottom-nav" aria-label="主导航">
      <button
        v-for="item in navigationItems"
        :key="item.label"
        class="bottom-nav__item"
        :class="{ 'bottom-nav__item--active': activeView === item.id }"
        type="button"
        :disabled="item.disabled"
        :aria-current="activeView === item.id ? 'page' : undefined"
        @click="activeView = item.id"
      >
        <span class="bottom-nav__icon" aria-hidden="true">{{ item.icon }}</span>
        <span>{{ item.label }}</span>
      </button>
    </nav>

    <AddHabitModal
      :open="isHabitModalOpen"
      :today="todayDate"
      :habit="editingHabit"
      @close="closeHabitModal"
      @save="saveHabit"
    />

    <div v-if="toastMessage" class="toast" role="status" aria-live="polite">
      {{ toastMessage }}
    </div>
  </div>
</template>
