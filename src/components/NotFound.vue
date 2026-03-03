<template>
  <div class="notfound-page">
    <div class="notfound-card">
      <div class="icon-wrapper">
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <path d="M16 16s-1.5-2-4-2-4 2-4 2M9 9h.01M15 9h.01"/>
        </svg>
      </div>
      <h1 class="title">404</h1>
      <p class="description">页面走丢啦</p>
      <AppButton type="primary" @click="goBack">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 19l-7-7 7 7"/>
        </svg>
        返回首页
      </AppButton>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import AppButton from '@/components/ui/AppButton.vue';

const router = useRouter();
const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.notfound-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
}

.notfound-card {
  text-align: center;
  padding: 60px 48px;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-lg);
  max-width: 480px;
  width: 100%;
}

.icon-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.icon-wrapper svg {
  color: var(--accent-primary);
  opacity: 0.8;
}

.title {
  font-family: var(--font-display);
  font-size: 72px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 16px 0;
  line-height: 1;
}

.description {
  font-size: 16px;
  color: var(--text-secondary);
  margin: 0 0 32px 0;
}
</style>
