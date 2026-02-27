<template>
  <div class="app-input" :class="{ 'app-input--error': error, 'app-input--disabled': disabled, [`app-input--${size}`]: true }">
    <label v-if="label" class="app-input__label">{{ label }}</label>
    <div class="app-input__wrapper" :class="{ 'app-input__wrapper--focused': focused, 'app-input__wrapper--with-prefix': $slots.prefix, 'app-input__wrapper--with-suffix': $slots.suffix }">
      <span v-if="$slots.prefix" class="app-input__prefix">
        <slot name="prefix"></slot>
      </span>
      <input
        v-if="!textarea"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        class="app-input__field"
        @input="handleInput"
        @focus="focused = true"
        @blur="focused = false"
        @keydown.enter="$emit('keydownEnter')"
      />
      <textarea
        v-else
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        class="app-input__field app-input__textarea"
        @input="handleInput"
        @focus="focused = true"
        @blur="focused = false"
        :rows="rows"
      ></textarea>
      <span v-if="$slots.suffix" class="app-input__suffix">
        <slot name="suffix"></slot>
      </span>
    </div>
    <span v-if="error" class="app-input__error">{{ error }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  },
  placeholder: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  error: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  textarea: {
    type: Boolean,
    default: false
  },
  rows: {
    type: Number,
    default: 4
  },
  size: {
    type: String,
    default: 'medium'
  }
})

const emit = defineEmits(['update:modelValue', 'keydownEnter'])

const focused = ref(false)

const handleInput = (e) => {
  emit('update:modelValue', e.target.value)
}
</script>

<style scoped>
.app-input {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.app-input__label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.app-input__wrapper {
  display: flex;
  align-items: center;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
  overflow: hidden;
}

.app-input__wrapper--focused {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.app-input--error .app-input__wrapper {
  border-color: #ef4444;
}

.app-input__prefix {
  display: flex;
  align-items: center;
  padding-left: 12px;
  color: var(--text-tertiary);
}

.app-input__suffix {
  display: flex;
  align-items: center;
  padding-right: 8px;
}

.app-input__wrapper--with-suffix {
  padding-right: 0;
}

.app-input__field {
  flex: 1;
  padding: 10px 14px;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
}

.app-input--large .app-input__field {
  padding: 14px 16px;
  font-size: 16px;
}

.app-input--small .app-input__field {
  padding: 8px 12px;
  font-size: 13px;
}

.app-input--large.app-input__wrapper {
  border-radius: var(--radius-md);
}

.app-input__field::placeholder {
  color: var(--text-tertiary);
}

.app-input__textarea {
  resize: vertical;
  min-height: 100px;
}

.app-input__error {
  font-size: 12px;
  color: #ef4444;
}
</style>
