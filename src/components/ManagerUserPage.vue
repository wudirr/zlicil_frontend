<template>
  <div id="managerUser">
    <div class="page-header">
      <h2 class="page-title">用户管理</h2>
    </div>
    
    <div class="search-panel">
      <div class="search-row">
        <AppInput v-model="searchParams.id" placeholder="请输入ID" @keydownEnter="doSearch" />
        <AppInput v-model="searchParams.userName" placeholder="请输入昵称" @keydownEnter="doSearch" />
      </div>
      <div class="search-row">
        <AppButton type="primary" @click="doSearch">搜索</AppButton>
        <AppButton type="secondary" @click="doReset">重置</AppButton>
      </div>
    </div>
    
    <div class="table-container">
      <AppTable :columns="columns" :data="data" :loading="loading">
        <template #userAvatar="{ record }">
          <div class="avatar-cell" @click="previewImage(record.userAvatar)">
            <img :src="record.userAvatar" alt="" />
          </div>
        </template>
        
        <template #userProfile="{ record }">
          <div class="tooltip-wrapper">
            <span class="cell-text">{{ record.userProfile || '暂无描述' }}</span>
            <div class="tooltip-content">{{ record.userProfile || '暂无描述' }}</div>
          </div>
        </template>
        
        <template #userRole="{ record }">
          <AppTag :type="record.userRole === 'admin' ? 'success' : 'info'">
            {{ record.userRole === 'admin' ? '管理员' : '用户' }}
          </AppTag>
        </template>
        
        <template #action="{ record }">
          <div class="action-cell">
            <AppButton size="small" type="danger" @click="doDelete(record.id)">
              删除
            </AppButton>
          </div>
        </template>
      </AppTable>
      
      <AppPagination
        :current="searchParams.current"
        :pageSize="searchParams.pageSize"
        :total="total"
        @change="doChange"
      />
    </div>
    
    <AppModal v-model="showPreview" title="头像预览" size="small">
      <div class="preview-content">
        <img :src="previewUrl" alt="" />
      </div>
    </AppModal>
    
    <AppModal v-model="deleteModalVisible" title="确认删除" centered :width="400">
      <div class="delete-modal-content">
        <div class="warning-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
        </div>
        <p>确定要删除这个用户吗？</p>
        <p class="hint">此操作不可恢复，请谨慎操作</p>
      </div>
      <template #footer>
        <AppButton @click="deleteModalVisible = false">取消</AppButton>
        <AppButton type="danger" @click="confirmDelete">确认删除</AppButton>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import request from '@/common/request'
import { message } from 'ant-design-vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppTag from '@/components/ui/AppTag.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import AppModal from '@/components/ui/AppModal.vue'

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '账号', dataIndex: 'userAccount', key: 'userAccount', width: 150 },
  { title: '昵称', dataIndex: 'userName', key: 'userName', width: 150 },
  { title: '头像', dataIndex: 'userAvatar', key: 'userAvatar', width: 80 },
  { title: '简述', dataIndex: 'userProfile', key: 'userProfile', width: 200 },
  { title: '身份', dataIndex: 'userRole', key: 'userRole', width: 100 },
  { title: '操作', key: 'action', width: 100 }
]

const data = ref([])
const total = ref(0)
const loading = ref(false)

const searchParams = reactive({
  current: 1,
  id: '',
  pageSize: 10,
  userName: ''
})

const showPreview = ref(false)
const previewUrl = ref('')
const deleteId = ref('')
const deleteModalVisible = ref(false)

const loadData = async () => {
  loading.value = true
  try {
    const res = await request.post('/api/user/list/page', searchParams)
    if (res?.code === 200) {
      data.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } finally {
    loading.value = false
  }
}

const doSearch = () => {
  searchParams.current = 1
  loadData()
}

const doReset = () => {
  searchParams.id = ''
  searchParams.userName = ''
  searchParams.current = 1
  loadData()
}

const doChange = (page, pageSize) => {
  searchParams.current = page
  searchParams.pageSize = pageSize
  loadData()
}

const doDelete = async (id) => {
  deleteId.value = id
  deleteModalVisible.value = true
}

const confirmDelete = async () => {
  const res = await request.post('/api/user/delete', { id: deleteId.value })
  if (res?.code === 200) {
    message.success('删除成功')
    loadData()
  } else {
    message.error('删除失败')
  }
  deleteModalVisible.value = false
}

const previewImage = (url) => {
  previewUrl.value = url
  showPreview.value = true
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
#managerUser {
  max-width: 1440px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.search-panel {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 24px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.search-row > * {
  flex: 1;
  min-width: 160px;
}

.table-container {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 24px;
  overflow-x: auto;
}

.avatar-cell {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
}

.avatar-cell img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-cell:hover {
  opacity: 0.8;
}

.cell-text {
  display: block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tooltip-wrapper {
  position: relative;
  display: inline-block;
  max-width: 100%;
}

.tooltip-content {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 12px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all var(--transition-fast);
  z-index: 100;
  margin-bottom: 8px;
}

.tooltip-content::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  border: 6px solid transparent;
  border-top-color: var(--border-color);
}

.tooltip-wrapper:hover .tooltip-content {
  opacity: 1;
  visibility: visible;
}

.action-cell {
  display: flex;
  gap: 8px;
}

.preview-content {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.preview-content img {
  max-width: 200px;
  max-height: 200px;
  object-fit: contain;
  border-radius: var(--radius-md);
}

@media (max-width: 768px) {
  .search-row {
    flex-direction: column;
  }
  
  .search-row > * {
    width: 100%;
  }
}

.delete-modal-content {
  text-align: center;
  padding: 20px 0;
}

.delete-modal-content .warning-icon {
  width: 56px;
  height: 56px;
  margin-bottom: 16px;
  color: #f59e0b;
}

.delete-modal-content p {
  font-size: 18px;
  color: var(--text-primary);
  margin: 0 0 8px;
}

.delete-modal-content .hint {
  font-size: 14px;
  color: var(--text-secondary);
}
</style>
