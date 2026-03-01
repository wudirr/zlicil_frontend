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
import index from '@/access/index'
import { useThemeStore } from '@/stores/theme';
import { storeToRefs } from 'pinia';
import { onMounted, watch, nextTick } from 'vue';
import { useBackgroundImageStore } from '@/stores/backgroundImage';

const route = useRoute();
const themeStore = useThemeStore();
const { theme } = storeToRefs(themeStore);
const isDark = theme.value === 'dark';
const bgStore = useBackgroundImageStore();

watch(() => bgStore.imageUrl, async (newUrl) => {
  await nextTick();
  const app = document.getElementById('App');
  if (app) {
    if (newUrl) {
      app.classList.add('has-bg-image');
      app.style.setProperty('--bg-image-url', `url(${newUrl})`);
    } else {
      app.classList.remove('has-bg-image');
    }
  }
});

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
  background: var(--bg-primary);
  transition: background var(--transition-medium), color var(--transition-medium);
}

.app-container {
  min-height: 100vh;
  background-color: var(--bg-primary);
  transition: background-color var(--transition-medium);
}

#App.has-bg-image {
  background-image: var(--bg-image-url);
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  background-blend-mode: overlay;
  background-color: rgba(0, 0, 0, 0.4);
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