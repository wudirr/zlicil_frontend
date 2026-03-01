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
  position: sticky;
  top: 0;
  z-index: 100;
}

.layout-body {
  display: flex;
  flex: 1;
  padding: 24px;
  gap: 16px;
  position: relative;
}

.sider-toggle {
  position: fixed;
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
  z-index: 50;
}

.sider-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-secondary);
  border-radius: 50%;
  cursor: pointer;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all var(--transition-fast);
}

.sider-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: var(--text-primary);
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
  border: 1px solid rgba(255, 255, 255, 0.08);
  margin-left: 40px;
  transition: margin-left var(--transition-base);
}

.layout-content.content-full {
  margin-left: 40px;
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