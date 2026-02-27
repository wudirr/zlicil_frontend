<template>
  <button class="theme-toggle" @click="themeStore.toggleTheme()" :title="isDark ? '切换到白天' : '切换到黑夜'">
    <span class="toggle-track">
      <span class="toggle-thumb" :class="{ 'is-dark': isDark }">
        <svg v-if="!isDark" class="icon sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
        <svg v-else class="icon moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      </span>
    </span>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useThemeStore } from '@/stores/theme'

const themeStore = useThemeStore()
const isDark = computed(() => themeStore.theme === 'dark')
</script>

<style scoped>
.theme-toggle {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-track {
  width: 56px;
  height: 30px;
  background: var(--bg-tertiary);
  border-radius: 15px;
  position: relative;
  transition: background var(--transition-medium);
  border: 1px solid var(--border-color);
}

.toggle-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 24px;
  height: 24px;
  background: var(--bg-secondary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-medium);
  box-shadow: var(--shadow-sm);
}

.toggle-thumb.is-dark {
  left: 29px;
  background: var(--accent-primary);
}

.icon {
  width: 14px;
  height: 14px;
  transition: transform var(--transition-medium);
}

.sun {
  color: var(--accent-primary);
}

.moon {
  color: white;
  transform: rotate(-20deg);
}

.toggle-thumb.is-dark .moon {
  transform: rotate(0deg);
}

.theme-toggle:hover .toggle-track {
  background: var(--border-color);
}
</style>
