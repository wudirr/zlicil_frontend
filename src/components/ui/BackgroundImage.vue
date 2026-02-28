<template>
  <Transition name="bg-fade">
    <div 
      v-if="imageUrl"
      class="bg-image-wrapper"
    >
      <div 
        class="bg-image"
        :style="{ backgroundImage: `url(${imageUrl})` }"
      />
    </div>
  </Transition>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { useBackgroundImageStore } from '@/stores/backgroundImage'

const bgStore = useBackgroundImageStore()
const { imageUrl } = storeToRefs(bgStore)
</script>

<style scoped>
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
}

.bg-fade-enter-active,
.bg-fade-leave-active {
  transition: opacity 1s ease;
}

.bg-fade-enter-from,
.bg-fade-leave-to {
  opacity: 0;
}
</style>
