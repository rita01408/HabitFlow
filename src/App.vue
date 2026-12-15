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
    value: '—',
    detail: '打卡功能暂未开放',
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
  { label: '今日', icon: '⌂', active: true },
  { label: '历史', icon: '▦', active: false },
  { label: '统计', icon: '▥', active: false },
  { label: '设置', icon: '⚙', active: false },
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
      <section class="welcome-panel" aria-labelledby="welcome-title">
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

      <section class="overview-section" aria-labelledby="overview-title">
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

      <section class="habits-section" aria-labelledby="habits-title">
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

        <div v-if="storageError" class="storage-alert" role="alert">
          {{ storageError }}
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

      <p class="preview-note">打卡、历史记录和相关统计功能暂未开放。</p>
    </main>

    <nav class="bottom-nav" aria-label="主导航">
      <span
        v-for="item in navigationItems"
        :key="item.label"
        class="bottom-nav__item"
        :class="{ 'bottom-nav__item--active': item.active }"
        :aria-current="item.active ? 'page' : undefined"
        :aria-disabled="!item.active"
      >
        <span class="bottom-nav__icon" aria-hidden="true">{{ item.icon }}</span>
        <span>{{ item.label }}</span>
      </span>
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
