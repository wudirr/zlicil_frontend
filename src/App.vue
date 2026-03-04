<template>
  <div id="App" :class="['app-container', { 'dark-mode': isDark }]">
    <div class="meteor-shower">
      <div 
        v-for="i in meteorCount" 
        :key="i" 
        class="meteor"
        :style="getMeteorStyle(i)"
      ></div>
    </div>
    <BackgroundImage />
    <Live2DWidget />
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
import Live2DWidget from './components/ui/Live2DWidget.vue';

const route = useRoute();
const themeStore = useThemeStore();
const { theme } = storeToRefs(themeStore);
const isDark = theme.value === 'dark';
const bgStore = useBackgroundImageStore();

const meteorCount = 15

const getMeteorStyle = (index) => {
  const delay = Math.random() * 15
  const duration = 2 + Math.random() * 2
  const right = Math.random() * 60
  
  return {
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    right: `${right}%`,
  }
}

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

/* 流星雨样式 */
.meteor-shower {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 9999;
  overflow: hidden;
}

.meteor {
  position: absolute;
  top: -10%;
  width: 2px;
  height: 40px;
  background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.6), rgba(255,255,255,0.8));
  border-radius: 2px;
  transform: rotate(30deg);
  animation: meteor-fall linear infinite;
  opacity: 0;
}

[data-theme="dark"] .meteor {
  background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.5), rgba(255,255,255,0.8));
  box-shadow: 0 0 8px rgba(255,255,255,0.6);
}

[data-theme="light"] .meteor {
  background: linear-gradient(to bottom, rgba(80,80,80,0), rgba(80,80,80,0.3), rgba(80,80,80,0.5));
  box-shadow: 0 0 5px rgba(80,80,80,0.4);
  opacity: 0;
}

@keyframes meteor-fall {
  0% {
    transform: translate(0, 0) rotate(30deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  100% {
    transform: translate(-80vw, 120vh) rotate(30deg);
    opacity: 0;
  }
}
</style>