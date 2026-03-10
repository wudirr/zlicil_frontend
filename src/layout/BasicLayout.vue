<template>
  <div id="basicLayout">
    <div class="layout-container">
      <header class="layout-header">
        <GlobalHeader />
      </header>
      
      <div class="layout-body">
        <div class="sider-toggle" v-if="useUserLoginStore().loginUser.userRole !== roleEnum.NO_LOGIN">
          <button class="sider-toggle-btn" @click="siderStore.toggle()" :title="siderStore.collapsed ? '展开侧边栏' : '收起侧边栏'">
            <svg v-if="siderStore.collapsed" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
        
        <aside class="layout-sider" v-if="useUserLoginStore().loginUser.userRole !== roleEnum.NO_LOGIN && !siderStore.collapsed">
          <GlobalSider />
        </aside>
        
        <main class="layout-content" :class="{ 'content-full': siderStore.collapsed || useUserLoginStore().loginUser.userRole === roleEnum.NO_LOGIN }">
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
import { useSiderStore } from '@/stores/sider';

const siderStore = useSiderStore();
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
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.layout-body {
  display: flex;
  flex: 1;
  padding: 88px 24px 24px 24px;
  gap: 16px;
  position: relative;
}

.sider-toggle {
  position: fixed;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  z-index: 50;
}

.sider-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 64px;
  border: none;
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  border: 1px solid var(--border-color);
  border-left: none;
  transition: all var(--transition-fast);
}

.sider-toggle-btn:hover {
  background: var(--bg-tertiary);
  color: var(--accent-primary);
  width: 36px;
}

.layout-sider {
  width: 200px;
  flex-shrink: 0;
}

.layout-content {
  flex: 1;
  min-width: 0;
  background: transparent;
  border-radius: var(--radius-lg);
  border: none;
  transition: margin-left var(--transition-base);
}

.layout-content.content-full {
  margin-left: 0;
}

.layout-footer {
  text-align: center;
  padding: 20px;
  background: transparent;
  border-top: 1px solid transparent;
}

[data-theme="light"] .layout-footer {
  background: var(--bg-primary);
  border-top: 1px solid var(--border-color);
}

.footer-link {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 500;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all var(--transition-fast);
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

[data-theme="light"] .footer-link {
  background: rgba(255, 255, 255, 0.6);
  text-shadow: none;
}

.footer-link:hover {
  color: var(--accent-primary);
  background: rgba(255, 255, 255, 0.2);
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