<script setup>
import { computed, onUnmounted, ref } from 'vue'
import AddHabitModal from './components/AddHabitModal.vue'
import HabitCard from './components/HabitCard.vue'

const now = new Date()
const currentDate = new Intl.DateTimeFormat('zh-CN', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(now)
const inputDate = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-')

const categories = ['全部', '学习', '运动', '生活']
const activeCategory = ref('全部')
const habits = ref([
  {
    id: 'reading',
    name: '晨间阅读',
    description: '读 20 分钟，让每天有一个安静的开始。',
    category: '学习',
    icon: '📚',
    done: true,
  },
  {
    id: 'water',
    name: '喝足 8 杯水',
    description: '用一杯水提醒自己好好照顾身体。',
    category: '生活',
    icon: '💧',
    done: false,
  },
  {
    id: 'exercise',
    name: '运动 30 分钟',
    description: '不求强度，动起来就是很好的开始。',
    category: '运动',
    icon: '🏃',
    done: true,
  },
  {
    id: 'english',
    name: '学习英语',
    description: '完成今天的单词和听力练习。',
    category: '学习',
    icon: '✍️',
    done: false,
  },
  {
    id: 'tidy',
    name: '睡前整理',
    description: '花 5 分钟整理桌面，也整理一下思绪。',
    category: '生活',
    icon: '🌿',
    done: true,
  },
])

const visibleHabits = computed(() => {
  if (activeCategory.value === '全部') return habits.value
  return habits.value.filter((habit) => habit.category === activeCategory.value)
})

const completedCount = computed(
  () => habits.value.filter((habit) => habit.done).length,
)

const overviewCards = computed(() => [
  {
    label: '今日已完成',
    value: String(completedCount.value).padStart(2, '0'),
    detail: `/ ${String(habits.value.length).padStart(2, '0')} 个习惯`,
    icon: '✓',
    tone: 'mint',
  },
  {
    label: '习惯总数',
    value: String(habits.value.length).padStart(2, '0'),
    detail: '保持自己的节奏',
    icon: '◷',
    tone: 'peach',
  },
  {
    label: '连续打卡',
    value: '07',
    detail: '天，继续保持',
    icon: '✦',
    tone: 'lilac',
  },
])

const isAddModalOpen = ref(false)
const toastMessage = ref('')
let toastTimeout

function showToast(message) {
  toastMessage.value = message
  window.clearTimeout(toastTimeout)
  toastTimeout = window.setTimeout(() => {
    toastMessage.value = ''
  }, 2800)
}

function addHabit(habit) {
  const icons = {
    学习: '📚',
    运动: '🏃',
    生活: '🌿',
  }

  habits.value.unshift({
    ...habit,
    id: `demo-${Date.now()}`,
    icon: icons[habit.category],
    done: false,
  })
  isAddModalOpen.value = false
  showToast('已添加到本次预览；刷新页面后将恢复演示内容。')
}

function explainCheckIn() {
  showToast('打卡功能尚未开放，当前状态仅用于界面演示。')
}

onUnmounted(() => {
  window.clearTimeout(toastTimeout)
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
          <span class="demo-label">演示数据</span>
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
            @click="isAddModalOpen = true"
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

        <div v-if="visibleHabits.length" class="habit-list">
          <HabitCard
            v-for="habit in visibleHabits"
            :key="habit.id"
            :habit="habit"
            @check="explainCheckIn"
          />
        </div>
        <div v-else class="empty-state">
          <span class="empty-state__icon" aria-hidden="true">🌱</span>
          <p>这个分类还没有习惯</p>
          <button class="text-button" type="button" @click="isAddModalOpen = true">
            添加一个习惯
          </button>
        </div>
      </section>

      <p class="preview-note">
        当前为界面预览，演示数据不会保存；打卡与其他页面暂未开放。
      </p>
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
      :open="isAddModalOpen"
      :today="inputDate"
      @close="isAddModalOpen = false"
      @save="addHabit"
    />

    <div v-if="toastMessage" class="toast" role="status" aria-live="polite">
      {{ toastMessage }}
    </div>
  </div>
</template>
