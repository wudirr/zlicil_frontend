<template>
  <div class="app-select" :class="{ 'app-select--open': open, 'app-select--disabled': disabled }">
    <label v-if="label" class="app-select__label">{{ label }}</label>
    <div class="app-select__wrapper" @click="toggleDropdown">
      <span class="app-select__value">
        {{ selectedLabel || placeholder }}
      </span>
      <span class="app-select__suffix">
        <span v-if="clearable && modelValue" class="app-select__clear" @click.stop="handleClear">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" stroke-width="1.5" fill="none"/>
          </svg>
        </span>
        <span class="app-select__arrow">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.5" fill="none"/>
          </svg>
        </span>
      </span>
    </div>
    <Transition name="dropdown">
      <div v-if="open" class="app-select__dropdown">
        <input 
          v-if="allowCreate"
          v-model="customInput"
          @keydown.enter="createCustomOption"
          @blur="handleCustomBlur"
          @click.stop
          class="app-select__input"
          placeholder="输入新值,回车选择"
        />
        <div 
          v-for="option in options" 
          :key="option.value"
          class="app-select__option"
          :class="{ 'app-select__option--selected': option.value === modelValue }"
          @click.stop="selectOption(option)"
        >
          {{ option.label }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: '请选择'
  },
  label: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  clearable: {
    type: Boolean,
    default: true
  },
  allowCreate: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'create'])

const open = ref(false)
const customInput = ref('')

const selectedLabel = computed(() => {
  const option = props.options.find(o => o.value === props.modelValue)
  return option ? option.label : props.modelValue
})

const toggleDropdown = () => {
  if (!props.disabled) {
    open.value = !open.value
  }
}

const selectOption = (option) => {
  emit('update:modelValue', option.value)
  open.value = false
}

const handleClear = () => {
  emit('update:modelValue', '')
  open.value = false
}

const createCustomOption = () => {
  if (customInput.value) {
    emit('update:modelValue', customInput.value)
    emit('create', customInput.value)
    customInput.value = ''
    open.value = false
  }
}

const handleCustomBlur = () => {
  if (customInput.value) {
    emit('update:modelValue', customInput.value)
    emit('create', customInput.value)
    customInput.value = ''
    open.value = false
  }
}

const handleClickOutside = (e) => {
  if (!e.target.closest('.app-select')) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.app-select {
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
}

.app-select:not(:has(.app-select__label)) {
  gap: 0;
}

.app-select__label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.app-select__wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.app-select__wrapper:hover {
  border-color: var(--text-tertiary);
}

.app-select--open .app-select__wrapper {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.app-select__value {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
}

.app-select__arrow {
  color: var(--text-tertiary);
  transition: transform var(--transition-fast);
}

.app-select__suffix {
  display: flex;
  align-items: center;
  gap: 8px;
}

.app-select__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--text-tertiary);
  transition: color var(--transition-fast);
}

.app-select__clear:hover {
  color: var(--accent-error);
}

.app-select--open .app-select__arrow {
  transform: rotate(180deg);
}

.app-select__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.app-select__input {
  width: 100%;
  padding: 10px 14px;
  background: var(--bg-tertiary);
  border: none;
  border-bottom: 1px solid var(--border-color);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
}

.app-select__input:focus {
  background: var(--bg-secondary);
}

.app-select__option {
  padding: 10px 14px;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.app-select__option:hover {
  background: var(--bg-tertiary);
}

.app-select__option--selected {
  background: rgba(249, 115, 22, 0.1);
  color: var(--accent-primary);
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
