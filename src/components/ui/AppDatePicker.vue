<template>
  <div class="app-date-picker">
    <label v-if="label" class="app-date-picker__label">{{ label }}</label>
    <div class="app-date-picker__wrapper">
      <input 
        type="date" 
        :value="startValue"
        class="app-date-picker__input"
        @change="handleStartChange"
      />
      <span class="app-date-picker__separator">至</span>
      <input 
        type="date" 
        :value="endValue"
        class="app-date-picker__input"
        @change="handleEndChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  label: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const startValue = ref('')
const endValue = ref('')

watch(() => props.modelValue, (val) => {
  if (val && val.length >= 2) {
    startValue.value = val[0]
    endValue.value = val[1]
  }
}, { immediate: true })

const handleStartChange = (e) => {
  startValue.value = e.target.value
  emitChange()
}

const handleEndChange = (e) => {
  endValue.value = e.target.value
  emitChange()
}

const emitChange = () => {
  const value = [startValue.value, endValue.value].filter(Boolean)
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<style scoped>
.app-date-picker {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.app-date-picker__label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.app-date-picker__wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.app-date-picker__input {
  padding: 10px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
  transition: all var(--transition-fast);
}

.app-date-picker__input:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.app-date-picker__input::-webkit-calendar-picker-indicator {
  filter: invert(0.5);
  cursor: pointer;
}

.app-date-picker__separator {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-tertiary);
}
</style>
