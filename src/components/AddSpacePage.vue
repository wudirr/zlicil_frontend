<template>
  <div id="addSpacePage">
    <AppToast ref="toastRef" />
    <div class="form-card">
      <h1 class="form-title">
        <template v-if="spaceId && spaceId !== ''">扩展空间</template>
        <template v-else-if="spaceType === SPACE_TYPE_ENUM.PRIVATE">创建私人空间</template>
        <template v-else-if="spaceType === SPACE_TYPE_ENUM.TEAM">创建团队空间</template>
      </h1>
      
      <div class="form-container">
        <AppInput 
          v-if="!spaceId"
          v-model="spaceParams.name" 
          label="空间名称" 
          placeholder="填写空间名称"
          :error="errors.name"
        />
        
        <div class="form-group">
          <label class="form-label">空间级别</label>
          <div class="level-options">
            <div 
              v-for="level in levelOptions" 
              :key="level.value"
              class="level-card"
              :class="['level-' + level.value, { active: spaceParams.level === level.value }]"
              @click="selectLevel(level.value)"
            >
              <div class="level-icon" :class="'icon-' + level.value">
                <svg v-if="level.value === 0" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                  <line x1="9" y1="9" x2="9.01" y2="9"/>
                  <line x1="15" y1="9" x2="15.01" y2="9"/>
                </svg>
                <svg v-else-if="level.value === 1" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="12 2 2 7 12 12 22 7 12 2"/>
                  <polyline points="2 17 12 22 22 17"/>
                  <polyline points="2 12 12 17 22 12"/>
                </svg>
              </div>
              <div class="level-info">
                <span class="level-name">{{ level.label }}</span>
                <span class="level-desc">{{ level.desc }}</span>
              </div>
              <div class="level-check" v-if="spaceParams.level === level.value">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        <template v-if="spaceId && spaceId !== ''">
          <AppInput 
            v-model.number="spaceParams.maxTotal" 
            label="空间最大容量" 
            type="number"
            placeholder="图片最大数量"
          />
          
          <AppInput 
            v-model.number="spaceParams.maxSize" 
            label="空间最大存储" 
            type="number"
            placeholder="存储空间大小(字节)"
          />
        </template>
        
        <AppButton 
          type="primary" 
          size="large" 
          block 
          :loading="loading"
          @click="handleSubmit"
        >
          提交
        </AppButton>
      </div>
    </div>
    
    <div class="info-card">
      <div class="info-header">
        <svg class="info-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="16" x2="12" y2="12"/>
          <line x1="12" y1="8" x2="12.01" y2="8"/>
        </svg>
        <span class="info-title">空间级别介绍</span>
      </div>
      <p class="info-text">
        * 目前仅支持开通普通版，如需升级空间，请联系 
        <a href="https://github.com/wudirr" target="_blank">程序员小宇</a>。
      </p>
      <div class="level-list">
        <div v-for="level in spaceLevelDesc" :key="level.text" class="level-item">
          <span class="level-badge">{{ level.icon }}</span>
          <span class="level-text">{{ level.text }}: 大小 {{ formatSize(level.maxSize) }}，数量 {{ level.maxCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/common/request'
import { SPACE_LEVEL_MAP, SPACE_LEVEL_OPTIONS, SPACE_LEVEL_ENUM } from '@/common/spaceLevel'
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum'
import { formatSize } from '@/common/formatUtil'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppToast from '@/components/AppToast.vue'

const route = useRoute()
const router = useRouter()
const toastRef = ref(null)

const showToast = (message, type = 'error') => {
  toastRef.value?.show(message, type)
}

const spaceId = ref(route.query.spaceId)
const spaceType = computed(() => {
  return route.query?.spaceType ? Number(route.query?.spaceType) : SPACE_TYPE_ENUM.PRIVATE
})

const loading = ref(false)
const errors = ref({})

const spaceParams = ref({
  name: '',
  level: SPACE_LEVEL_ENUM.COMMON
})

const spaceLevelDesc = ref([])

const levelOptions = [
  { 
    value: SPACE_LEVEL_ENUM.COMMON, 
    label: '普通版', 
    desc: '适合个人使用'
  },
  { 
    value: SPACE_LEVEL_ENUM.PROCESSIONAL, 
    label: '专业版', 
    desc: '适合小团队'
  },
  { 
    value: SPACE_LEVEL_ENUM.FLAGSHIP, 
    label: '旗舰版', 
    desc: '适合企业级'
  }
]

const selectLevel = (level) => {
  spaceParams.value.level = level
}

const handleSubmit = async () => {
  errors.value = {}
  
  if (!spaceId.value && !spaceParams.value.name) {
    errors.value.name = '请输入空间名称'
    return
  }
  
  loading.value = true
  
  try {
    if (spaceId.value && spaceId.value !== '') {
      const res = await request.post('/api/space/update', {
        ...spaceParams.value,
        id: spaceId.value,
        spaceType: spaceType.value
      })
      
      if (res?.code === 200) {
        router.back()
      } else {
        showToast(res?.message || '更新空间失败')
      }
    } else {
      const res = await request.post('/api/space/add', {
        ...spaceParams.value,
        spaceType: spaceType.value
      })
      
      if (res?.code === 200) {
        showToast('创建空间成功', 'success')
        setTimeout(() => {
          window.location.href = '/'
        }, 1000)
      } else {
        showToast(res?.message || '创建空间失败')
      }
    }
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const res = await request.get('/api/space/get/level')
  if (res?.code === 200) {
    spaceLevelDesc.value = res.data || []
  }
  
  if (spaceId.value && spaceId.value !== '') {
    const spaceRes = await request.post('/api/space/get/list', {
      current: 1,
      pageSize: 1,
      id: spaceId.value
    })
    
    if (spaceRes?.code === 200) {
      spaceParams.value = spaceRes.data.records[0]
      spaceParams.value.level = SPACE_LEVEL_MAP[spaceParams.value.level]
    }
  }
})
</script>

<style scoped>
#addSpacePage {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  animation: fadeIn 0.6s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.form-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 40px;
}

.form-title {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 32px 0;
  text-align: center;
}

.form-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.level-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.level-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--bg-tertiary);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.level-card:hover {
  border-color: var(--text-tertiary);
}

.level-card.active {
  background: rgba(249, 115, 22, 0.05);
}

.level-card.level-0.active {
  border-color: #22c55e;
}

.level-card.level-1.active {
  border-color: #3b82f6;
}

.level-card.level-2.active {
  border-color: #f59e0b;
}

.level-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  flex-shrink: 0;
}

.level-icon.icon-0 {
  background: rgba(34, 197, 94, 0.1);
  color: #22c55e;
}

.level-icon.icon-1 {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.level-icon.icon-2 {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.level-card.level-0.active .level-icon.icon-0 {
  background: #22c55e;
  color: white;
}

.level-card.level-1.active .level-icon.icon-1 {
  background: #3b82f6;
  color: white;
}

.level-card.level-2.active .level-icon.icon-2 {
  background: #f59e0b;
  color: white;
}

.level-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.level-name {
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.level-desc {
  font-size: 13px;
  color: var(--text-tertiary);
}

.level-check {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
}

.level-card.level-0 .level-check {
  background: #22c55e;
}

.level-card.level-1 .level-check {
  background: #3b82f6;
}

.level-card.level-2 .level-check {
  background: #f59e0b;
}

.info-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 28px;
  border: 1px solid var(--border-light);
}

.info-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.info-icon {
  color: var(--accent-primary);
  flex-shrink: 0;
}

.info-title {
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.info-text {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0 0 20px 0;
}

.info-text a {
  color: var(--accent-primary);
  text-decoration: none;
}

.info-text a:hover {
  text-decoration: underline;
}

.level-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.level-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
}

.level-badge {
  font-size: 18px;
}

.level-text {
  font-size: 14px;
  color: var(--text-secondary);
}

@media (max-width: 640px) {
  .form-card {
    padding: 24px;
  }
  
  .form-title {
    font-size: 24px;
  }
}
</style>
