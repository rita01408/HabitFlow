<script setup>
defineProps({
  habit: {
    type: Object,
    required: true,
  },
})

defineEmits(['check'])
</script>

<template>
  <article class="habit-card" :class="{ 'habit-card--done': habit.done }">
    <div
      class="habit-card__symbol"
      :class="`habit-card__symbol--${habit.category}`"
      aria-hidden="true"
    >
      {{ habit.icon }}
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
      <span
        class="habit-status"
        :class="{ 'habit-status--done': habit.done }"
      >
        <span aria-hidden="true">{{ habit.done ? '✓' : '○' }}</span>
        {{ habit.done ? '今日已完成' : '等待打卡' }}
      </span>
      <button
        class="check-button"
        :class="{ 'check-button--done': habit.done }"
        type="button"
        :disabled="habit.done"
        :aria-label="habit.done ? `${habit.name}今日已完成` : `演示打卡：${habit.name}`"
        @click="$emit('check')"
      >
        <span aria-hidden="true">{{ habit.done ? '✓' : '＋' }}</span>
        {{ habit.done ? '已打卡' : '打卡' }}
      </button>
    </div>
  </article>
</template>
