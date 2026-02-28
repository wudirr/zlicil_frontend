<template>
  <component 
    :is="href ? 'a' : 'button'"
    class="app-button" 
    :class="[
      `app-button--${type}`,
      `app-button--${size}`,
      { 'app-button--loading': loading, 'app-button--block': block }
    ]"
    :disabled="disabled || loading"
    :href="href"
    :target="target"
    @click="handleClick"
  >
    <span class="app-button__loader" v-if="loading">
      <svg class="spinner" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>
    </span>
    <span class="app-button__content" :class="{ 'app-button__content--hidden': loading }">
      <slot></slot>
    </span>
  </component>
</template>

<script setup>
const props = defineProps({
  type: {
    type: String,
    default: 'primary'
  },
  size: {
    type: String,
    default: 'medium'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  block: {
    type: Boolean,
    default: false
  },
  href: {
    type: String,
    default: ''
  },
  target: {
    type: String,
    default: '_self'
  }
})

const emit = defineEmits(['click'])

const handleClick = (e) => {
  if (!props.disabled && !props.loading) {
    emit('click', e)
  }
}
</script>

<style scoped>
.app-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-body);
  font-weight: 500;
  text-decoration: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-base);
  border: none;
  outline: none;
  position: relative;
  overflow: hidden;
  white-space: nowrap;
}

.app-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.app-button--small {
  padding: 6px 14px;
  font-size: 13px;
}

.app-button--medium {
  padding: 10px 20px;
  font-size: 14px;
}

.app-button--large {
  padding: 14px 28px;
  font-size: 16px;
}

.app-button--primary {
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-primary) 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.25);
}

.app-button--primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(249, 115, 22, 0.35);
}

.app-button--primary:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.25);
}

.app-button--secondary {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.app-button--secondary:hover:not(:disabled) {
  background: var(--bg-secondary);
  border-color: var(--text-tertiary);
}

.app-button--ghost {
  background: transparent;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

.app-button--ghost:hover:not(:disabled) {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border-color: var(--text-tertiary);
}

.app-button--link {
  background: transparent;
  color: var(--accent-primary);
  border: none;
  box-shadow: none;
}

.app-button--link:hover:not(:disabled) {
  color: var(--accent-hover);
  text-decoration: underline;
  transform: none;
  box-shadow: none;
}

.app-button--success {
  background: linear-gradient(135deg, var(--accent-success) 0%, #00a87d 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(0, 184, 148, 0.25);
}

.app-button--success:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 184, 148, 0.35);
}

.app-button--danger {
  background: linear-gradient(135deg, var(--accent-error) 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.25);
}

.app-button--danger:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(249, 115, 22, 0.35);
}

.app-button--warning {
  background: #f59e0b;
  border: none;
  color: white;
}

.app-button--warning:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(245, 158, 11, 0.35);
}

.app-button--block {
  width: 100%;
}

.app-button__loader {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-button__content--hidden {
  visibility: hidden;
}

.spinner {
  width: 20px;
  height: 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .app-button {
    transition: none;
  }
  
  .app-button:hover:not(:disabled) {
    transform: none;
  }
  
  .spinner {
    animation: none;
  }
}

[data-theme="dark"] .app-button--primary {
  box-shadow: 0 2px 12px rgba(255, 107, 107, 0.25);
}

[data-theme="dark"] .app-button--primary:hover:not(:disabled) {
  box-shadow: 0 4px 20px rgba(255, 107, 107, 0.35);
}

[data-theme="dark"] .app-button--success {
  box-shadow: 0 2px 12px rgba(0, 217, 165, 0.25);
}

[data-theme="dark"] .app-button--danger {
  box-shadow: 0 2px 12px rgba(255, 107, 107, 0.25);
}

[data-theme="light"] .app-button--danger,
[data-theme="light"] .app-button--warning {
  color: #1a1a1a;
}
</style>
