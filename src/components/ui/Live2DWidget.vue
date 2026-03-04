<template>
  <div v-if="showLive2D"></div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const showLive2D = ref(true)

onMounted(() => {
  if (window.innerWidth < 768) return

  const loadExternalResource = (url, type) => {
    return new Promise((resolve, reject) => {
      let tag
      if (type === 'css') {
        tag = document.createElement('link')
        tag.rel = 'stylesheet'
        tag.href = url
      } else if (type === 'js') {
        tag = document.createElement('script')
        tag.src = url
      }
      if (tag) {
        tag.onload = () => resolve(url)
        tag.onerror = () => reject(url)
        document.head.appendChild(tag)
      }
    })
  }

  const live2dPath = '/live2d-widget/'

  Promise.all([
    loadExternalResource(live2dPath + 'waifu.css', 'css'),
    loadExternalResource(live2dPath + 'live2d.min.js', 'js'),
    loadExternalResource(live2dPath + 'waifu-tips.js', 'js')
  ]).then(() => {
    window.initWidget({
      isLocalModel: true,
      waifuPath: live2dPath + 'waifu-tips.json',
      modelsPath: live2dPath + 'model',
      drag: true,
      modelListPath: live2dPath + 'model/model_list.json',
      tools: ['hitokoto', 'switch-model', 'switch-texture', 'photo', 'quit']
    })
  })
})
</script>
