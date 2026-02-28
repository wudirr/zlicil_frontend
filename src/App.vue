<template>
  <div id="App" :class="['app-container', { 'dark-mode': isDark }]">
    <BackgroundImage />
    <template v-if="route.path.includes('/user') && !route.path.includes('/manager') ">
      <RouterView />
    </template>
    <template v-else>
      <BasicLayout />
    </template>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router';
import BasicLayout from './layout/BasicLayout.vue';
import BackgroundImage from '@/components/ui/BackgroundImage.vue';
import index from '@/access/index'
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { onMounted } from 'vue';

const route = useRoute();
const themeStore = useThemeStore();
const { theme } = storeToRefs(themeStore);
const isDark = theme.value === 'dark';

onMounted(() => {
  themeStore.$patch({ theme: theme.value });
});
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: var(--font-body);
  color: var(--text-primary);
  background: transparent;
  transition: background var(--transition-medium), color var(--transition-medium);
}

.app-container {
  min-height: 100vh;
  background: transparent;
  transition: background var(--transition-medium);
}

#App {
  min-height: 100vh;
}

/* 全局过渡 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 滚动条美化 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-tertiary);
}

::-webkit-scrollbar-thumb {
  background: var(--text-tertiary);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-secondary);
}

/* 选中文本颜色 */
::selection {
  background: var(--accent-primary);
  color: white;
}
</style>
