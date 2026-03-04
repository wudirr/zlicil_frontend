<template>
  <div id="spacePage">
    <div class="space-header">
      <div class="space-info">
        <h2 class="space-title">
          {{ space.name }}
          <span class="space-type-badge" :class="space.spaceType === SPACE_TYPE_ENUM.TEAM ? 'team' : 'private'">
            {{ space.spaceType === SPACE_TYPE_ENUM.PRIVATE ? '私人空间' : '团队空间' }}
          </span>
        </h2>
        <div class="space-meta">
          <AppTag :type="levelType">{{ SPACE_LEVEL_MAP[space.level] || '普通' }}</AppTag>
          <div class="space-progress">
            <span class="progress-label">容量: {{ space.totalCount }}/{{ space.maxTotal }}</span>
            <div class="progress-bar">
              <div class="progress-fill"
                :style="{ width: `${Math.min((space.totalSize / space.maxSize) * 100, 100)}%` }"></div>
            </div>
            <span class="progress-label">{{ formatSize(space.totalSize) }} / {{ formatSize(space.maxSize) }}</span>
          </div>
        </div>
      </div>

      <div class="space-actions">
        <router-link :to="`/uploadPicture?spaceId=${props.id}`">
          <AppButton v-if="canUpload" type="secondary">
            <template #prefix>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </template>
            上传图片
          </AppButton>
        </router-link>
        <AppButton v-if="space.spaceType === SPACE_TYPE_ENUM.TEAM && canManage" type="secondary"
          :href="`/manager/spaceUser?id=${props.id}`" target="_blank">
          <template #prefix>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </template>
          成员管理
        </AppButton>
        <AppButton v-if="canEdit" type="secondary" @click="batchEdit">
          <template #prefix>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </template>
          批量修改
        </AppButton>
        <AppButton v-if="canManage" type="secondary" :href="`/analyze?spaceId=${props.id}`" target="_blank">
          <template #prefix>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </template>
          分析空间
        </AppButton>
      </div>
    </div>

    <SearchComponents :searchParams="searchParams" :doSearch="doSearch" :doReset="doReset" />

    <div class="color-search">
      <span class="color-search-label">按颜色搜索:</span>
      <div class="color-picker-wrapper">
        <input type="color" :value="searchColor" @input="onColorInput" class="color-input" />
      </div>
      <AppButton type="secondary" size="small" @click="onColorSearch">
        搜索
      </AppButton>
    </div>

    <PictureListPage :data="data" :loading="loading" :isPrivate="true" :loadData="loadData" :spaceId="props.id"
      :canEdit="canEdit" :canDelete="canDelete" :canManager="canManage" :canUpload="canUpload" :canViewer="canViewer" />

    <div class="pagination-wrapper">
      <AppPagination :current="searchParams.current" :pageSize="searchParams.pageSize" :total="total"
        @change="pageChange" />
    </div>

    <AppModal v-model="showBatchEdit" title="批量修改">
      <div class="batch-form">
        <AppInput v-model="batchForm.name" label="名称" placeholder="名称{序号}  比如name{序号} -> name{1}....name{2}">
          <template #hint>
            <span class="input-hint">使用 {序号} 批量命名</span>
          </template>
        </AppInput>
        <AppInput v-model="batchForm.introduction" label="简介" placeholder="请输入简介" />
        <AppInput v-model="batchForm.category" label="分类" placeholder="请输入分类" />
        <div class="batch-tags">
          <label class="input-label">标签</label>
          <div class="tags-input-wrapper">
            <span v-for="(tag, index) in batchForm.tags" :key="index" class="tag-item">
              {{ tag }}
              <button @click="removeTag(index)" class="tag-remove">×</button>
            </span>
            <div class="tag-input-group">
              <select v-model="selectedTag" @change="addTag" class="tag-select">
                <option value="">选择标签</option>
                <option v-for="tag in tagOptions" :key="tag.value" :value="tag.value">
                  {{ tag.label }}
                </option>
              </select>
              <input v-model="newTag" placeholder="输入新标签" @keydown.enter.prevent="addCustomTag" class="tag-input" />
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <AppButton type="secondary" @click="showBatchEdit = false">取消</AppButton>
        <AppButton type="primary" @click="submitBatchEdit" :loading="batchLoading">提交</AppButton>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, watchEffect, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatSize } from '@/common/formatUtil'
import { SPACE_LEVEL_ENUM, SPACE_LEVEL_MAP } from '@/common/spaceLevel'
import { SPACE_PERMISSION_ENUM } from '@/common/SpacePermission'
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum'
import request from '@/common/request'
import AppButton from '@/components/ui/AppButton.vue'
import AppTag from '@/components/ui/AppTag.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppInput from '@/components/ui/AppInput.vue'
import PictureListPage from '@/components/PictureListPage.vue'
import SearchComponents from '@/components/SearchComponents.vue'

const props = defineProps({
  id: {
    type: String,
    required: true,
    default: ''
  }
})

const route = useRoute()
const router = useRouter()

const permissionList = ref([])
const space = ref({})
const total = ref(0)
const loading = ref(true)
const searchColor = ref('#ffffff')
const showBatchEdit = ref(false)
const batchLoading = ref(false)
const newTag = ref('')
const selectedTag = ref('')
const tagOptions = ref([])

const batchForm = ref({
  name: '',
  category: '',
  introduction: '',
  tags: []
})

const loadTagOptions = async () => {
  const res = await request.get('/api/picture/get/recommend')
  if (res?.code === 200) {
    const categories = res.data.categories || []
    const tags = res.data.tags || []
    categoryOptions.value = categories.map(c => ({ label: c, value: c }))
    tagOptions.value = tags.map(t => ({ label: t, value: t }))
  }
}

const categoryOptions = ref([])

const searchParams = ref({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
  spaceId: props.id
})

const checkPermission = (permission) => {
  return computed(() => permissionList.value.includes(permission))
}

const canEdit = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canViewer = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_VIEW)
const canDelete = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_DELETE)
const canUpload = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_UPLOAD)
const canManage = checkPermission(SPACE_PERMISSION_ENUM.SPACE_USER_MANAGE)

const levelType = computed(() => {
  if (space.value.level === SPACE_LEVEL_ENUM.COMMON) return 'success'
  if (space.value.level === SPACE_LEVEL_ENUM.PROCESSIONAL) return 'warning'
  return 'info'
})

onMounted(() => {
  loadTagOptions()
})

watch(() => props.id, () => {
  searchParams.value = {
    current: 1,
    pageSize: 12,
    sortField: 'createTime',
    sortOrder: 'descend',
    spaceId: props.id
  }
})

const loadData = async () => {
  const res = await request.post('/api/picture/get/list/vo', searchParams.value)
  if (res?.code === 200) {
    data.value = res.data.records
    total.value = res.data.total
    loading.value = false

    const spaceRes = await request.get('/api/space/get/id', { id: props.id })
    if (spaceRes?.code === 200) {
      space.value = spaceRes.data
    }
  }
}

const data = ref([])

watchEffect(async () => {
  if (route.query.page) {
    searchParams.value.current = Number(route.query.page)
  }

  const res = await request.get('/api/space/get/id', { id: props.id })
  if (res?.code === 200) {
    space.value = res.data
    permissionList.value = res.data.permissions || []
  }

  loadData()
})

const pageChange = (page, pageSize) => {
  searchParams.value.current = page
  router.push({
    path: route.path,
    query: { ...route.query, page }
  })
  loadData()
}

const doSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params, current: 1 }
  loadData()
}

const doReset = () => {
  searchParams.value = {
    current: 1,
    pageSize: 12,
    sortField: 'createTime',
    sortOrder: 'descend',
    spaceId: props.id
  }
  router.push({ path: route.path, query: { page: 1 } })
  loadData()
}

const onColorInput = (e) => {
  searchColor.value = e.target.value
}

const onColorSearch = async () => {
  const color = searchColor.value
  const res = await request.post('/api/picture/get/color', { color, spaceId: props.id })
  if (res?.code === 200) {
    data.value = res.data
    total.value = 12
  }
}

const batchEdit = () => {
  showBatchEdit.value = true
}

const addTag = () => {
  if (selectedTag.value && !batchForm.value.tags.includes(selectedTag.value)) {
    batchForm.value.tags.push(selectedTag.value)
  }
  selectedTag.value = ''
}

const addCustomTag = () => {
  if (newTag.value && !batchForm.value.tags.includes(newTag.value)) {
    batchForm.value.tags.push(newTag.value)
  }
  newTag.value = ''
}

const removeTag = (index) => {
  batchForm.value.tags.splice(index, 1)
}

const submitBatchEdit = async () => {
  batchLoading.value = true
  const pictureIdList = data.value.map(item => item.id)

  const res = await request.post('/api/picture/update/batch', {
    ...batchForm.value,
    pictureIds: pictureIdList,
    spaceId: props.id
  })

  batchLoading.value = false
  if (res?.code === 200) {
    showBatchEdit.value = false
    batchForm.value = { name: '', category: '', introduction: '', tags: [] }
    loadData()
  }
}
</script>

<style scoped>
#spacePage {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.space-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.space-info {
  flex: 1;
  min-width: 280px;
}

.space-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 12px 0;
}

.space-type-badge {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 500;
}

.space-type-badge.private {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.space-type-badge.team {
  background: rgba(116, 185, 255, 0.15);
  color: #74b9ff;
}

.space-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.space-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.progress-bar {
  width: 120px;
  height: 6px;
  background: var(--bg-tertiary);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent-primary);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.space-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.color-search {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 20px 0;
}

.color-search-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.color-picker-wrapper {
  position: relative;
}

.color-input {
  width: 48px;
  height: 48px;
  padding: 0;
  border: 2px solid var(--border-color);
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.color-input::-webkit-color-swatch-wrapper {
  padding: 0;
}

.color-input::-webkit-color-swatch {
  border: none;
  border-radius: 4px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
}

.batch-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.tags-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
}

.tag-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: rgba(249, 115, 22, 0.1);
  color: var(--accent-primary);
  border-radius: 20px;
  font-size: 13px;
}

.tag-remove {
  background: none;
  border: none;
  color: var(--accent-primary);
  cursor: pointer;
  padding: 0;
  font-size: 16px;
  line-height: 1;
}

.tag-input {
  flex: 1;
  min-width: 100px;
  padding: 6px 10px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--text-primary);
  outline: none;
}

.tag-input:focus {
  border-color: var(--accent-primary);
}

.tag-input-group {
  display: flex;
  gap: 8px;
  flex: 1;
  min-width: 200px;
}

.tag-select {
  padding: 6px 10px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 13px;
  color: var(--text-primary);
  cursor: pointer;
  outline: none;
  min-width: 100px;
}

.tag-select:focus {
  border-color: var(--accent-primary);
}

.input-hint {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-tertiary);
}

@media (max-width: 640px) {
  .space-header {
    flex-direction: column;
  }

  .space-actions {
    width: 100%;
  }

  .space-actions :deep(.app-button) {
    flex: 1;
  }
}
</style>
