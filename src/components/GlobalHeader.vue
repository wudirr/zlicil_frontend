<template>
  <div id="globalHeader" :class="{ 'header-hidden': isHidden }">
    <div class="header-left">
      <div class="logo">
        <img src="../assets/logo.png" alt="logo" class="logo-image">
        <span class="logo-text">zelin智能云图库</span>
      </div>
    </div>
    
    <nav class="header-nav">
      <router-link 
        v-for="item in visibleItems" 
        :key="item.key" 
        :to="item.key"
        class="nav-item"
        :class="{ active: currentPath === item.key }"
      >
        <component :is="item.icon" class="nav-icon" />
        <span class="nav-label">{{ item.label }}</span>
      </router-link>
    </nav>
    
    <div class="header-right">
      <ThemeToggle />
      <div class="user-area" v-if="userStore.loginUser.userRole === roleEnum.NO_LOGIN">
        <button class="login-btn" @click="login">登录</button>
      </div>
      <div class="user-area" v-else>
        <div class="user-avatar" @click="showUserMenu = !showUserMenu">
          <img :src="userStore.loginUser.userAvatar" alt="avatar" />
        </div>
        <span class="username">{{ userStore.loginUser.userName ?? '未登录' }}</span>
        
        <div class="user-dropdown" v-if="showUserMenu" @click.stop>
          <button class="dropdown-item" @click="toUserProfile">
            <svg class="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            个人中心
          </button>
          <button class="dropdown-item" @click="toPicture">
            <svg class="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            我的图库
          </button>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item" @click="logOut">
            <svg class="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            退出登录
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { h, onMounted, ref, computed, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';
import request from '@/common/request';
import { message } from 'ant-design-vue';
import routes from '@/common/routes';
import ThemeToggle from './ThemeToggle.vue';

const current = ref(['/']);
const userStore = useUserLoginStore();
const items = ref([]);
const showUserMenu = ref(false);
const route = useRoute();

const isHidden = ref(false);
let lastScrollY = 0;

const currentPath = computed(() => route.path);

const visibleItems = computed(() => items.value.filter(item => item.key));

let tmpRoutes = routes;

onMounted(async () => {
  await userStore.getUser();
  const loginRole = userStore.loginUser?.userRole ?? roleEnum.NO_LOGIN;
  tmpRoutes = routes.filter((route) => {
    const routeAccess = route.meta?.access ?? roleEnum.NO_LOGIN;
    if (routeAccess === roleEnum.NO_LOGIN) {
      return true;
    }
    if (loginRole === roleEnum.NO_LOGIN) {
      return false;
    }
    if (routeAccess === roleEnum.IS_ADMIN && loginRole !== roleEnum.IS_ADMIN) {
      return false;
    }
    return true;
  });
  
  tmpRoutes.forEach((route) => {
    if (route.is_hidden) {
      return
    }
    items.value.push({
      key: route.path,
      icon: route.icon,
      label: route.name
    })
  })

  const handleScroll = () => {
    const currentScrollY = window.scrollY;
    if (currentScrollY <= 0) {
      isHidden.value = false;
    } else if (currentScrollY > lastScrollY) {
      isHidden.value = true;
    } else {
      isHidden.value = false;
    }
    lastScrollY = currentScrollY;
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
})

const router = useRouter();

const toUserProfile = () => {
  showUserMenu.value = false;
  router.push('/user/profile');
}

const toPicture = async () => {
  showUserMenu.value = false;
  const user = useUserLoginStore().loginUser;
  if (user.id === '' || !user.id || user.userRole === roleEnum.NO_LOGIN) {
    router.replace('/user/login');
    return;
  }
  const searchParams = ref({
    "current": 1,
    "pageSize": 1,
    "userId": user.id
  })
  const res = await request.post('/api/space/get/list/vo', searchParams.value);
  if (res?.code === 200) {
    if (res?.data?.records.length <= 0) {
      router.replace('/addSpace');
    } else {
      router.replace(`/space/${res?.data?.records[0].id}`)
    }
  } else {
    message.warn('请先创建空间')
  }
}

const login = () => {
  router.push({
    path: '/user/login'
  })
}

const logOut = async () => {
  showUserMenu.value = false;
  const res = await request.get('/api/user/logout');
  if (res.code === 200) {
    message.success('退出成功');
    router.push({
      path: '/user/login'
    })
  } else {
    message.error('退出失败');
  }
}

router.afterEach((to, from, next) => {
  if (to.matched.length === 0) {
    router.push('/notFound')
  }
  current.value = [to.path];
})
</script>

<style scoped>
#globalHeader {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 32px;
  background: transparent;
  border-bottom: 1px solid transparent;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1001;
  transition: background var(--transition-medium), border-color var(--transition-medium), transform 0.3s ease;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

[data-theme="light"] #globalHeader {
  background: var(--bg-primary);
}

#globalHeader.header-hidden {
  transform: translateY(-100%);
}

.header-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-image {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.logo-text {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.5px;
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.nav-item:hover {
  color: var(--text-primary);
  background: var(--bg-tertiary);
}

.nav-item.active {
  color: var(--accent-primary);
  background: rgba(225, 112, 85, 0.1);
}

.nav-icon {
  font-size: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.login-btn {
  padding: 8px 20px;
  background: var(--accent-primary);
  color: white;
  border: none;
  border-radius: 20px;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(225, 112, 85, 0.3);
}

.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid var(--border-color);
  transition: border-color var(--transition-fast);
}

.user-avatar:hover {
  border-color: var(--accent-primary);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.username {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-secondary);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  min-width: 160px;
  animation: dropdownFade 0.2s ease;
}

@keyframes dropdownFade {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 16px;
  background: none;
  border: none;
  color: var(--text-primary);
  font-family: var(--font-body);
  font-size: 14px;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.dropdown-item:hover {
  background: var(--bg-tertiary);
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: 6px 0;
}

.dropdown-icon {
  width: 18px;
  height: 18px;
  margin-right: 8px;
  flex-shrink: 0;
}

@media (max-width: 768px) {
  #globalHeader {
    padding: 0 16px;
  }
  
  .logo-text {
    display: none;
  }
  
  .nav-label {
    display: none;
  }
  
  .username {
    display: none;
  }
}
</style>
