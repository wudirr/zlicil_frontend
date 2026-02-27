<template>
  <div id="globalSider" class="sider-container">
    <nav class="sider-nav">
      <router-link 
        v-for="item in menuItems" 
        :key="item.key"
        :to="item.key"
        class="nav-item"
        :class="{ active: isActive(item.key) }"
      >
        <span class="nav-icon">
          <component :is="item.iconComponent" v-if="item.iconComponent" />
        </span>
        <span class="nav-label">{{ item.label }}</span>
      </router-link>
      
      <div class="nav-divider"></div>
      
      <router-link 
        to="/addSpace?spaceType=1" 
        class="nav-item nav-item--cta"
        :class="{ active: isActive('/addSpace?spaceType=1') }"
      >
        <span class="nav-icon nav-icon--cta">
          <PlusOutlined />
        </span>
        <span class="nav-label">创建团队</span>
      </router-link>
      
      <div v-if="teamList.length > 0" class="team-section">
        <div class="team-header">
          <span class="team-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </span>
          <span class="team-label">我的团队</span>
          <span class="team-count">{{ teamList.length }}</span>
        </div>
        <router-link 
          v-for="space in teamList" 
          :key="space.id"
          :to="`/space/${space.id}`"
          class="nav-item team-item"
          :class="{ active: isActive(`/space/${space.id}`) }"
        >
          <span class="team-avatar" :style="getAvatarStyle(space.level)">
            <svg v-if="space.level == 0 || !space.level" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
            <svg v-else-if="space.level == 1" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              <path d="M12 11v4"/>
              <circle cx="12" cy="9" r="1" fill="currentColor"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </span>
          <span class="nav-label">{{ space.name }}</span>
        </router-link>
      </div>
      
      <div v-else class="team-empty">
        <span class="team-empty-text">暂无团队空间</span>
      </div>
    </nav>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { TeamOutlined, PlusOutlined, UserOutlined, HomeOutlined, PictureOutlined, BarChartOutlined } from '@ant-design/icons-vue'
import routes from '@/common/routes'
import request from '@/common/request'

const route = useRoute()
const menuItems = ref([])
const teamList = ref([])
const activeKey = ref('/')

const iconMap = {
  HomeOutlined,
  PictureOutlined,
  BarChartOutlined,
  UserOutlined
}

const isActive = (key) => {
  return activeKey.value === key
}

const getAvatarStyle = (level) => {
  if (level == 0 || !level) {
    return { background: '#6b7280', color: 'white' }
  } else if (level == 1) {
    return { background: '#3b82f6', color: 'white' }
  } else if (level == 2) {
    return { background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', color: 'white' }
  }
  return { background: '#6b7280', color: 'white' }
}

watch(() => route.fullPath, (fullPath) => {
  const parts = fullPath.split('/')
  if (parts[parts.length - 2] === 'space') {
    const id = parts[parts.length - 1]
    const found = teamList.value.find(space => space.id === id)
    if (found) {
      activeKey.value = fullPath
    } else {
      activeKey.value = '/mySpace'
    }
  } else if (fullPath.startsWith('/addSpace')) {
    activeKey.value = '/addSpace?spaceType=1'
  } else if (fullPath.startsWith('/mySpace')) {
    activeKey.value = '/mySpace'
  } else {
    activeKey.value = fullPath.split('?')[0]
  }
}, { immediate: true })

onMounted(async () => {
  routes.forEach(routeItem => {
    if (routeItem.is_sider) {
      menuItems.value.push({
        key: routeItem.path,
        iconComponent: routeItem.icon ? iconMap[routeItem.icon?.name] : null,
        label: routeItem.name
      })
    }
  })
  
  const res = await request.post('/api/spaceUser/get/added')
  if (res?.code === 200) {
    const spaces = res.data || []
    for (const space of spaces) {
      const detailRes = await request.get('/api/space/get/id', { id: space.id })
      if (detailRes?.code === 200) {
        space.level = detailRes.data.level
      }
    }
    teamList.value = spaces
  }
})
</script>

<style scoped>
.sider-container {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 16px 12px;
}

.sider-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  text-decoration: none;
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  transition: all var(--transition-base);
  cursor: pointer;
}

.nav-item:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(249, 115, 22, 0.08) 100%);
  color: var(--accent-primary);
}

.nav-item--cta {
  background: linear-gradient(135deg, var(--accent-primary) 0%, #c75b45 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.3);
}

.nav-item--cta:hover {
  background: linear-gradient(135deg, #d47860 0%, var(--accent-primary) 100%);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.4);
}

.nav-item--cta.active {
  background: linear-gradient(135deg, #d47860 0%, #b54d38 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(249, 115, 22, 0.3);
}

.nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  color: inherit;
  flex-shrink: 0;
}

.nav-icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.nav-icon--cta :deep(svg) {
  width: 16px;
  height: 16px;
}

.nav-label {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--border-color), transparent);
  margin: 16px 0;
}

.team-section {
  margin-top: 8px;
}

.team-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px 8px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.team-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  opacity: 0.8;
}

.team-icon svg {
  width: 15px;
  height: 15px;
}

.team-label {
  flex: 1;
}

.team-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: var(--bg-tertiary);
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-tertiary);
}

.team-item {
  padding-left: 16px;
  padding-right: 12px;
  font-size: 13px;
}

.team-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: white;
  flex-shrink: 0;
}

.team-avatar[level="0"] {
  background: #6b7280;
}

.team-avatar[level="1"] {
  background: #3b82f6;
}

.team-avatar[level="2"] {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
}

.team-item.active .team-avatar {
  background: var(--accent-primary);
  color: white;
}

.team-empty {
  padding: 16px;
  text-align: center;
}

.team-empty-text {
  font-size: 13px;
  color: var(--text-tertiary);
}

[data-theme="dark"] .nav-item--cta {
  box-shadow: 0 2px 12px rgba(255, 107, 107, 0.3);
}

[data-theme="dark"] .nav-item--cta:hover {
  box-shadow: 0 4px 16px rgba(255, 107, 107, 0.4);
}
</style>
