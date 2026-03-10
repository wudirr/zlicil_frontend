import { createRouter, createWebHistory } from 'vue-router'
import routes from '../common/routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.path === '/') {
      if (savedPosition) {
        return savedPosition
      }
      return
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ top: 0 })
      }, 100)
    })
  }
})

export default router
