<template>
  <div id="userLayOut">
    <header class="layout-header">
      <div class="header-container">
        <router-link to="/" class="brand">
          <div class="brand-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
              <line x1="12" y1="22.08" x2="12" y2="12"/>
            </svg>
          </div>
          <span class="brand-text">zelin智能云图库</span>
        </router-link>
      </div>
    </header>
    
    <main class="layout-content">
      <div class="content-wrapper">
        <router-view />
      </div>
    </main>
    
    <footer class="layout-footer">
      <a href="https://github.com/wudirr" class="footer-link">zelin出版社</a>
    </footer>
  </div>
</template>

<script setup>
</script>

<style scoped>
#userLayOut {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
}

.layout-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
}

.layout-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content-wrapper {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
}

@media (min-width: 1200px) {
  .content-wrapper {
    padding-top: 24px;
  }
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 12px 24px 4px;
}

.content-wrapper {
  flex: 1;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 4px 24px;
}

@media (min-width: 1200px) {
  .content-wrapper {
    padding-top: 8px;
  }
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
}

.brand-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  border-radius: 12px;
  color: white;
  box-shadow: 0 4px 16px rgba(225, 112, 85, 0.25);
}

.brand-text {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.5px;
}

.layout-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  overflow: hidden;
}

.content-wrapper {
  width: 100%;
  max-width: 600px;
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.layout-footer {
  padding: 20px;
  text-align: center;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
}

.footer-link {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-tertiary);
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-link:hover {
  color: var(--accent-primary);
}

@media (max-width: 480px) {
  .header-container {
    padding: 12px 16px;
  }
  
  .brand-icon {
    width: 38px;
    height: 38px;
  }
  
  .brand-text {
    font-size: 18px;
  }
  
  .layout-content {
    padding: 24px 16px;
  }
}
</style>
