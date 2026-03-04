<template>
  <MeteorShower />
  <Transition name="bg-fade">
    <div 
      v-if="imageUrl && isDarkTheme"
      class="bg-image-wrapper"
    >
      <div 
        class="bg-image"
        :class="{ 'bg-image--loaded': isLoaded }"
        :style="{ backgroundImage: `url(${imageUrl})` }"
      />
      <div 
        v-if="!isLoaded && prevImageUrl"
        class="bg-image bg-image--prev"
        :style="{ backgroundImage: `url(${prevImageUrl})` }"
      />
    </div>
  </Transition>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBackgroundImageStore } from '@/stores/backgroundImage'
import { useThemeStore } from '@/stores/theme'
import MeteorShower from './MeteorShower.vue'

const bgStore = useBackgroundImageStore()
const { imageUrl } = storeToRefs(bgStore)

const themeStore = useThemeStore()
const { theme } = storeToRefs(themeStore)

const isDarkTheme = computed(() => {
  return document.documentElement.getAttribute('data-theme') === 'dark'
})

const isLoaded = ref(true)
const prevImageUrl = ref('')

watch(theme, () => {
  // 强制触发响应式更新
})

const preloadImage = (url) => {
  return new Promise((resolve) => {
    if (!url) {
      resolve()
      return
    }
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = url
  })
}

watch(imageUrl, async (newUrl, oldUrl) => {
  if (newUrl && newUrl !== oldUrl) {
    prevImageUrl.value = oldUrl || ''
    isLoaded.value = false
    
    await preloadImage(newUrl)
    isLoaded.value = true
  }
}, { immediate: true })
</script>

<style scoped>
.meteor-shower {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.bg-image-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: -1;
  pointer-events: none;
}

.bg-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  filter: brightness(0.4);
  opacity: 0;
  transition: opacity 0.6s ease;
}

.bg-image--loaded {
  opacity: 1;
}

.bg-image--prev {
  opacity: 1;
  transition: opacity 0.6s ease;
}

.bg-fade-enter-active,
.bg-fade-leave-active {
  transition: opacity 0.8s ease;
}

.bg-fade-enter-from,
.bg-fade-leave-to {
  opacity: 0;
}
</style>