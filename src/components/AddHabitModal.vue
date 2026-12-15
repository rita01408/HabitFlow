<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  today: {
    type: String,
    required: true,
  },
  habit: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'save'])

const name = ref('')
const description = ref('')
const category = ref('学习')
const createdAt = ref(props.today)
const validationError = ref('')
const isEditing = computed(() => props.habit !== null)

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return

    name.value = props.habit?.name ?? ''
    description.value = props.habit?.description ?? ''
    category.value = props.habit?.category ?? '学习'
    createdAt.value = props.habit?.createdAt ?? props.today
    validationError.value = ''
  },
)

function submitForm() {
  const trimmedName = name.value.trim()
  if (!trimmedName) {
    validationError.value = '习惯名称去除首尾空格后不能为空。'
    return
  }

  emit('save', {
    name: trimmedName,
    description: description.value.trim(),
    category: category.value,
    createdAt: createdAt.value,
  })
}
</script>

<template>
  <div
    v-if="open"
    class="modal-backdrop"
    @click.self="emit('close')"
  >
    <section
      class="habit-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-habit-title"
    >
      <div class="modal-heading">
        <div>
          <p class="eyebrow">为自己设定一个小目标</p>
          <h2 id="add-habit-title">{{ isEditing ? '编辑习惯' : '添加习惯' }}</h2>
        </div>
        <button
          class="icon-button"
          type="button"
          aria-label="关闭"
          @click="emit('close')"
        >
          ×
        </button>
      </div>

      <form class="habit-form" @submit.prevent="submitForm">
        <label class="form-field">
          <span>习惯名称 <span class="required-mark">*</span></span>
          <input
            v-model="name"
            type="text"
            placeholder="例如：每天阅读 20 分钟"
            required
            autofocus
            @input="validationError = ''"
          />
        </label>
        <p v-if="validationError" class="form-error" role="alert">
          {{ validationError }}
        </p>

        <label class="form-field">
          <span>描述</span>
          <textarea
            v-model="description"
            rows="3"
            placeholder="写下一点补充说明（选填）"
          ></textarea>
        </label>

        <div class="form-row">
          <label class="form-field">
            <span>分类</span>
            <select v-model="category">
              <option>学习</option>
              <option>运动</option>
              <option>生活</option>
            </select>
          </label>
          <label class="form-field">
            <span>创建日期</span>
            <input v-model="createdAt" type="date" required />
          </label>
        </div>

        <p class="form-note">习惯信息会保存在此浏览器中。</p>

        <div class="modal-actions">
          <button
            class="button button--secondary"
            type="button"
            @click="emit('close')"
          >
            取消
          </button>
          <button class="button button--primary" type="submit">
            {{ isEditing ? '保存修改' : '添加习惯' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>
