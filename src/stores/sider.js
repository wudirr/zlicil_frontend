import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useSiderStore = defineStore('sider', () => {
  const collapsed = ref(localStorage.getItem('siderCollapsed') === 'true')

  const setCollapsed = (value) => {
    collapsed.value = value
    localStorage.setItem('siderCollapsed', value)
  }

  const toggle = () => {
    setCollapsed(!collapsed.value)
  }

  return {
    collapsed,
    setCollapsed,
    toggle
  }
})
