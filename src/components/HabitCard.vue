<script setup>
import { computed } from 'vue'

const props = defineProps({
  habit: {
    type: Object,
    required: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  checkedToday: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['edit', 'delete', 'toggle-check-in'])

const categoryIcons = {
  学习: '📚',
  运动: '🏃',
  生活: '🌿',
}
const categoryIcon = computed(() => categoryIcons[props.habit.category] ?? '🌱')
</script>

<template>
  <article class="habit-card">
    <div
      class="habit-card__symbol"
      :class="`habit-card__symbol--${habit.category}`"
      aria-hidden="true"
    >
      {{ categoryIcon }}
    </div>

    <div class="habit-card__content">
      <div class="habit-card__title-row">
        <h3>{{ habit.name }}</h3>
        <span class="category-tag" :class="`category-tag--${habit.category}`">
          {{ habit.category }}
        </span>
      </div>
      <p>{{ habit.description }}</p>
    </div>

    <div class="habit-card__action">
      <span class="habit-status">
        {{ checkedToday ? '今日已打卡' : '今日尚未打卡' }}
      </span>
      <div class="habit-card__controls">
        <button
          class="habit-action-button"
          type="button"
          :disabled="disabled"
          @click="emit('edit')"
        >
          编辑
        </button>
        <button
          class="habit-action-button habit-action-button--danger"
          type="button"
          :disabled="disabled"
          @click="emit('delete')"
        >
          删除
        </button>
        <button
          class="check-button"
          :class="{ 'check-button--checked': checkedToday }"
          type="button"
          :disabled="disabled"
          :aria-pressed="checkedToday"
          :aria-label="checkedToday ? '取消今天的打卡' : '今日打卡'"
          @click="emit('toggle-check-in')"
        >
          {{ checkedToday ? '取消打卡' : '打卡' }}
        </button>
      </div>
    </div>
  </article>
</template>
