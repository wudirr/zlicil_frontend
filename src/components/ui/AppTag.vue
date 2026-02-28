<template>
  <span 
    class="app-tag" 
    :class="[
      `app-tag--${type}`,
      `app-tag--${size}`,
      { 
        'app-tag--closable': closable,
        'app-tag--checkable': checkable,
        'app-tag--checked': checkable && checked
      }
    ]"
    @click="handleClick"
  >
    <slot></slot>
    <button v-if="closable" class="app-tag__close" @click.stop="$emit('close')">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
        <path d="M2 2L10 10M10 2L2 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
  </span>
</template>

<script setup>
const props = defineProps({
  type: {
    type: String,
    default: 'default'
  },
  size: {
    type: String,
    default: 'medium'
  },
  closable: {
    type: Boolean,
    default: false
  },
  checkable: {
    type: Boolean,
    default: false
  },
  checked: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'update:checked', 'change'])

const handleClick = () => {
  emit('update:checked', !props.checked)
  emit('change', !props.checked)
}
</script>

<style scoped>
.app-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-body);
  font-weight: 500;
  border-radius: 20px;
  white-space: nowrap;
  transition: all var(--transition-base);
  border: 1px solid var(--border-color);
}

.app-tag--checkable {
  cursor: pointer;
  user-select: none;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.app-tag--checkable:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.app-tag--checkable {
  cursor: pointer;
  user-select: none;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.app-tag--checkable {
  cursor: pointer;
  user-select: none;
}

.app-tag--small {
  padding: 3px 10px;
  font-size: 11px;
}

.app-tag--medium {
  padding: 5px 14px;
  font-size: 13px;
}

.app-tag--large {
  padding: 7px 18px;
  font-size: 14px;
}

.app-tag--default {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.app-tag--primary {
  background: rgba(249, 115, 22, 0.15);
  color: var(--accent-primary);
}

.app-tag--success {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.app-tag--warning {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
}

.app-tag--danger {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.app-tag--info {
  background: rgba(116, 185, 255, 0.15);
  color: #74b9ff;
}

.app-tag--green {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
  border-color: rgba(34, 197, 94, 0.3);
}

.app-tag--orange {
  background: rgba(249, 115, 22, 0.15);
  color: #f97316;
  border-color: rgba(249, 115, 22, 0.3);
}

.app-tag--cyan {
  background: rgba(6, 182, 212, 0.15);
  color: #06b6d4;
  border-color: rgba(6, 182, 212, 0.3);
}

.app-tag--gold {
  background: linear-gradient(135deg, rgba(234, 179, 8, 0.2) 0%, rgba(234, 179, 8, 0.1) 100%);
  color: #eab308;
  border-color: rgba(234, 179, 8, 0.4);
  font-weight: 600;
}

.app-tag :deep(.tag-icon) {
  width: 14px;
  height: 14px;
  margin-right: 4px;
}

.app-tag--checked {
  background: linear-gradient(135deg, var(--accent-primary) 0%, #c75b45 100%) !important;
  color: white !important;
  border-color: var(--accent-primary) !important;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.3);
  cursor: pointer;
}

.app-tag--checked:hover {
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.4);
  transform: translateY(-1px);
}

.app-tag__close {
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity var(--transition-fast);
}

.app-tag__close:hover {
  opacity: 1;
}
</style>
