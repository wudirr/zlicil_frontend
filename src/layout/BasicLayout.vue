<template>
  <div id="basicLayout">
    <div class="layout-container">
      <header class="layout-header">
        <GlobalHeader />
      </header>
      
      <div class="layout-body">
        <aside class="layout-sider" v-if="useUserLoginStore().loginUser.userRole !== roleEnum.NO_LOGIN">
          <GlobalSider />
        </aside>
        
        <main class="layout-content">
          <RouterView />
        </main>
      </div>
      
      <footer class="layout-footer">
        <a href="https://github.com/wudirr" class="footer-link">zelin出版社</a>
      </footer>
    </div>
  </div>
</template>

<script setup>
import roleEnum from '@/common/roleEnum';
import GlobalHeader from '@/components/GlobalHeader.vue';
import GlobalSider from '@/components/GlobalSider.vue';
import { useUserLoginStore } from '@/stores/userLogin';

</script>

<style scoped>
#basicLayout {
  min-height: 100vh;
  background: transparent;
  transition: background var(--transition-medium);
}

.layout-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout-header {
  position: sticky;
  top: 0;
  z-index: 100;
}

.layout-body {
  display: flex;
  flex: 1;
  padding: 24px;
  gap: 24px;
}

.layout-sider {
  width: 200px;
  flex-shrink: 0;
}

.layout-sider :deep(.ant-layout-sider) {
  background: rgba(20, 20, 20, 0.4) !important;
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.layout-sider :deep(.ant-menu) {
  background: transparent !important;
  border: none !important;
}

.layout-content {
  flex: 1;
  min-width: 0;
  background: transparent;
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.layout-footer {
  text-align: center;
  padding: 20px;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
}

.footer-link {
  font-family: var(--font-display);
  font-size: 16px;
  color: var(--text-tertiary);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.footer-link:hover {
  color: var(--accent-primary);
}

@media (max-width: 768px) {
  .layout-body {
    padding: 16px;
    flex-direction: column;
  }
  
  .layout-sider {
    width: 100%;
  }
}
</style>