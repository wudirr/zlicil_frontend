
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useBackgroundImageStore = defineStore('backgroundImage', () => {
  const imageUrl = ref('')

  const setImage = (url) => {
    imageUrl.value = url
  }

  const clearImage = () => {
    imageUrl.value = ''
  }

  return { imageUrl, setImage, clearImage }
})
