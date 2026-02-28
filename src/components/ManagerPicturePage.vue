<template>
  <div id="managerUser">
    <div class="page-header">
      <h2 class="page-title">图片管理</h2>
      <div class="header-actions">
        <AppButton type="primary" href="/uploadPicture" target="_blank">
          + 创建图片
        </AppButton>
        <AppButton type="secondary" href="/uploadPicture/batch" target="_blank">
          批量获取图片
        </AppButton>
      </div>
    </div>
    
    <div class="search-panel">
      <div class="search-row">
        <AppInput v-model="searchParams.id" placeholder="请输入ID" />
        <AppInput v-model="searchParams.userId" placeholder="请输入用户ID" />
        <AppInput v-model="searchParams.searchText" placeholder="请输入关键词" />
        <AppSelect
          v-model="searchParams.reviewStatus"
          :options="reviewStatusOptions"
          placeholder="审核状态"
          clearable
        />
      </div>
      <div class="search-row">
        <AppButton type="primary" @click="handleSearch">搜索</AppButton>
        <AppButton type="secondary" @click="handleReset">重置</AppButton>
      </div>
    </div>
    
    <div class="table-container">
      <AppTable :columns="columns" :data="data" :loading="loading">
        <template #name="{ record }">
          <div class="tooltip-wrapper">
            <span class="cell-name">{{ record.name }}</span>
            <div class="tooltip-content">{{ record.name }}</div>
          </div>
        </template>
        
        <template #introduction="{ record }">
          <div class="tooltip-wrapper">
            <span class="cell-intro">{{ record.introduction || '暂无描述' }}</span>
            <div class="tooltip-content">{{ record.introduction || '暂无描述' }}</div>
          </div>
        </template>
        
        <template #userId="{ record }">
          <div class="tooltip-wrapper">
            <span class="cell-id">{{ record.user?.id }}</span>
            <div class="tooltip-content">{{ record.user?.id }}</div>
          </div>
        </template>
        
        <template #url="{ record }">
          <div class="image-cell" @click="previewImage(record.url)">
            <img :src="record.url" alt="" />
          </div>
        </template>
        
        <template #category="{ record }">
          <AppTag type="info">{{ record.category || '默认' }}</AppTag>
        </template>
        
        <template #tags="{ record }">
          <div class="tags-cell">
            <AppTag v-for="tag in (record.tags || []).slice(0, 3)" :key="tag" size="small">
              {{ tag }}
            </AppTag>
          </div>
        </template>
        
        <template #message="{ record }">
          <div class="info-cell">
            <span>分辨率: {{ record.picWidth }} × {{ record.picHeight }}</span>
            <span>大小: {{ formatSize(record.picSize) }}</span>
            <span>格式: {{ record.picFormat }}</span>
          </div>
        </template>
        
        <template #reviewMessage="{ record }">
          <div class="review-cell">
            <AppTag :type="getReviewStatusType(record.reviewStatus)">
              {{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}
            </AppTag>
            <p v-if="record.reviewMessage" class="review-msg">描述: {{ record.reviewMessage }}</p>
            <div class="tooltip-wrapper">
              <span class="reviewer-id">审核人ID: {{ record.reviewerId || '-' }}</span>
              <div class="tooltip-content" v-if="record.reviewerId">{{ record.reviewerId }}</div>
            </div>
          </div>
        </template>
        
        <template #action="{ record }">
          <div class="action-cell">
            <AppButton 
              size="small" 
              @click.stop="handleGoToDetail(record.id)"
            >
              前往
            </AppButton>
            <AppButton 
              v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.PASS"
              size="small" 
              type="warning"
              @click.stop="handleReview(record.id, PIC_REVIEW_STATUS_ENUM.PASS)"
            >
              通过
            </AppButton>
            <AppButton 
              v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.REJECT"
              size="small" 
              type="danger"
              @click.stop="handleReview(record.id, PIC_REVIEW_STATUS_ENUM.REJECT)"
            >
              拒绝
            </AppButton>
            <AppButton 
              size="small" 
              type="danger"
              @click.stop="handleDelete(record.id)"
            >
              删除
            </AppButton>
          </div>
        </template>
      </AppTable>
      
      <AppPagination
        :current="searchParams.current"
        :pageSize="searchParams.pageSize"
        :total="total"
        @change="handlePageChange"
      />
    </div>
    
    <AppModal v-model="showPreview" title="图片预览" size="large">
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
        <p>确定要删除这张图片吗？</p>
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
import { formatSize } from '@/common/formatUtil'
import { PIC_REVIEW_STATUS_MAP, PIC_REVIEW_STATUS_ENUM, PIC_REVIEW_STATUS_OPTIONS } from '@/common/reviewStatus'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppTag from '@/components/ui/AppTag.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import AppModal from '@/components/ui/AppModal.vue'

const showPreview = ref(false)
const previewUrl = ref('')
const deleteId = ref('')
const deleteModalVisible = ref(false)

const previewImage = (url) => {
  previewUrl.value = url
  showPreview.value = true
}

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '用户ID', dataIndex: 'userId', key: 'userId', width: 100 },
  { title: '名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '简介', dataIndex: 'introduction', key: 'introduction', width: 150 },
  { title: '图片', dataIndex: 'url', key: 'url', width: 100 },
  { title: '分类', dataIndex: 'category', key: 'category', width: 100 },
  { title: '标签', dataIndex: 'tags', key: 'tags', width: 200 },
  { title: '图片信息', dataIndex: 'message', key: 'message', width: 180 },
  { title: '审核信息', dataIndex: 'reviewMessage', key: 'reviewMessage', width: 200 },
  { title: '编辑时间', dataIndex: 'editTime', key: 'editTime', width: 120 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 120 },
  { title: '审核时间', dataIndex: 'reviewTime', key: 'reviewTime', width: 120 },
  { title: '操作', key: 'action', width: 200 }
]

const reviewStatusOptions = PIC_REVIEW_STATUS_OPTIONS

const data = ref([])
const total = ref(0)
const loading = ref(false)

const searchParams = reactive({
  category: '',
  current: 1,
  id: '',
  pageSize: 10,
  searchText: '',
  sortField: 'editTime',
  sortOrder: 'descend',
  tags: [],
  userId: ''
})

const getReviewStatusType = (status) => {
  if (status === PIC_REVIEW_STATUS_ENUM.PASS) return 'success'
  if (status === PIC_REVIEW_STATUS_ENUM.REJECT) return 'danger'
  return 'warning'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await request.post('/api/picture/get/list', searchParams)
    if (res?.code === 200) {
      data.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  searchParams.current = 1
  loadData()
}

const handleReset = () => {
  searchParams.id = ''
  searchParams.userId = ''
  searchParams.searchText = ''
  searchParams.reviewStatus = undefined
  searchParams.current = 1
  loadData()
}

const handlePageChange = (page, pageSize) => {
  searchParams.current = page
  searchParams.pageSize = pageSize
  loadData()
}

const handleReview = async (id, reviewStatus, reviewMessage = '') => {
  const res = await request.post('/api/picture/review', {
    id,
    reviewStatus,
    reviewMessage
  })
  
  if (res?.code === 200) {
    loadData()
  }
}

const handleDelete = async (id) => {
  deleteId.value = id
  deleteModalVisible.value = true
}

const confirmDelete = async () => {
  const res = await request.post('/api/picture/delete', { id: deleteId.value })
  if (res?.code === 200) {
    loadData()
  }
  deleteModalVisible.value = false
}

const handleGoToDetail = (id) => {
  window.open(`/picture/${id}`, '_blank')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
#managerUser {
  max-width: 100%;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 12px;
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

.cell-name, .cell-intro, .cell-id {
  display: block;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tooltip-wrapper {
  position: relative;
  display: inline-block;
  max-width: 100%;
  cursor: default;
}

.tooltip-wrapper .cell-name,
.tooltip-wrapper .cell-intro,
.tooltip-wrapper .cell-id {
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
  font-family: var(--font-body);
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: all var(--transition-fast);
  z-index: 100;
  box-shadow: var(--shadow-md);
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

.image-cell {
  width: 64px;
  height: 48px;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.image-cell:hover {
  opacity: 0.8;
}

.image-cell img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-content {
  display: flex;
  justify-content: center;
  align-items: center;
}

.preview-content img {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
  border-radius: var(--radius-md);
}

.tags-cell {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.info-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--text-secondary);
}

.review-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.review-msg {
  font-size: 12px;
  color: var(--text-secondary);
  margin: 0;
}

.reviewer-id {
  font-size: 11px;
  color: var(--text-tertiary);
}

.action-cell {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.action-cell :deep(.app-button:first-child) {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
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
