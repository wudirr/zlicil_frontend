<template>
  <div class="picture-card" :class="{ 'is-private': isPrivate }">
    <div class="card-image-wrapper" @click="goToDetail">
      <div class="skeleton" v-if="!imageLoaded"></div>
      <img 
        :src="picture.thumbUrl || picture.url" 
        :alt="picture.name || '图片'"
        class="card-image"
        @load="onImageLoad"
        :class="{ 'image-loaded': imageLoaded }"
      />
      <div class="image-overlay"></div>
      
      <div class="card-hover-overlay">
        <div class="hover-content" @click.stop>
          <div class="tags-section" v-if="picture.tags && picture.tags.length > 0">
            <div class="tags-wrapper">
              <span 
                v-for="(tag, index) in displayTags" 
                :key="index" 
                class="tag"
              >
                {{ tag }}
              </span>
              <span v-if="remainingTags > 0" class="tag tag-more">+{{ remainingTags }}</span>
            </div>
          </div>

          <div class="category-section" v-if="picture.category">
            <span class="category-text">{{ picture.category }}</span>
          </div>

          <button class="view-btn" @click.stop="goToDetail">
            <span class="btn-text">前往</span>
            <span class="btn-arrow">&rarr;</span>
          </button>

          <div class="hover-actions" v-if="isPrivate && (canViewer || canEdit || canDelete)">
            <button 
              v-if="canViewer" 
              class="action-btn share-btn" 
              @click.stop="doShare"
              title="分享"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="18" cy="5" r="3"/>
                <circle cx="6" cy="12" r="3"/>
                <circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
            </button>
            
            <button 
              v-if="canViewer" 
              class="action-btn search-btn" 
              @click.stop="doSearch"
              title="搜相似"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            
            <button 
              v-if="canEdit" 
              class="action-btn edit-btn" 
              @click.stop="doEdit"
              title="编辑"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            
            <button 
              v-if="canDelete" 
              class="action-btn delete-btn" 
              @click.stop="doDelete"
              title="删除"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                <line x1="10" y1="11" x2="10" y2="17"/>
                <line x1="14" y1="11" x2="14" y2="17"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="card-info" v-if="showTitle">
      <h3 class="card-title">{{ picture.name || '未命名' }}</h3>
    </div>

    <AppModal v-model="showDeleteConfirm" title="确认删除">
      <div class="delete-confirm-content">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="warning-icon">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p class="confirm-text">确定要删除这张图片吗？</p>
        <p class="confirm-hint">此操作不可撤销</p>
      </div>
      <template #footer>
        <AppButton type="secondary" @click="showDeleteConfirm = false">取消</AppButton>
        <AppButton type="danger" @click="confirmDelete" :loading="deleting">删除</AppButton>
      </template>
    </AppModal>

    <AppModal v-model="showShareModal" title="分享图片">
      <div class="share-content">
        <img :src="picture.url" class="share-preview" />
        <div class="share-link">
          <input type="text" :value="shareUrl" readonly class="share-input" />
          <button class="copy-btn" @click="copyShareLink">复制</button>
        </div>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import request from '@/common/request'
import AppModal from '@/components/ui/AppModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useBackgroundImageStore } from '@/stores/backgroundImage'

const bgStore = useBackgroundImageStore()

const props = defineProps({
  picture: {
    type: Object,
    required: true
  },
  spaceId: {
    type: String,
    default: ''
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  canViewer: {
    type: Boolean,
    default: false
  },
  canEdit: {
    type: Boolean,
    default: false
  },
  canDelete: {
    type: Boolean,
    default: false
  },
  showTitle: {
    type: Boolean,
    default: true
  },
  loadData: {
    type: Function,
    default: () => {}
  }
})

const router = useRouter()
const imageLoaded = ref(false)
const showDeleteConfirm = ref(false)
const deleting = ref(false)
const deleteId = ref('')
const showShareModal = ref(false)
const shareUrl = ref('')

const displayTags = computed(() => {
  if (!props.picture.tags || props.picture.tags.length === 0) return []
  return props.picture.tags.slice(0, 3)
})

const remainingTags = computed(() => {
  if (!props.picture.tags) return 0
  return Math.max(0, props.picture.tags.length - 3)
})

const onImageLoad = () => {
  imageLoaded.value = true
}

const goToDetail = () => {
  const imageUrl = props.picture.url || props.picture.fromUrl
  bgStore.setImage(imageUrl)
  const path = props.spaceId 
    ? `/picture/${props.picture.id}?spaceId=${props.spaceId}`
    : `/picture/${props.picture.id}`
  router.push(path)
}

const doShare = () => {
  shareUrl.value = `${window.location.protocol}//${window.location.host}/picture/${props.picture.id}`
  showShareModal.value = true
}

const copyShareLink = async () => {
  await navigator.clipboard.writeText(shareUrl.value)
  message.success('链接已复制')
}

const doSearch = () => {
  router.push(`/get/similar?id=${props.picture.id}`)
}

const doEdit = () => {
  const path = props.spaceId 
    ? `/uploadPicture?id=${props.picture.id}&spaceId=${props.spaceId}`
    : `/uploadPicture?id=${props.picture.id}`
  router.push(path)
}

const doDelete = () => {
  deleteId.value = props.picture.id
  showDeleteConfirm.value = true
}

const confirmDelete = async () => {
  deleting.value = true
  try {
    const res = await request.post('/api/picture/delete', { id: deleteId.value })
    if (res?.code === 200) {
      message.success('删除成功')
      showDeleteConfirm.value = false
      props.loadData()
    } else {
      message.error('删除失败')
    }
  } catch (error) {
    message.error('删除失败')
  } finally {
    deleting.value = false
  }
}
</script>

<style scoped>
.picture-card {
  position: relative;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--bg-secondary);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-medium);
}

.picture-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}

.picture-card.is-private:hover .card-image {
  filter: blur(8px);
  transform: scale(1.15);
}

.card-image-wrapper {
  position: relative;
  width: 100%;
  padding-bottom: 75%;
  overflow: hidden;
  cursor: pointer;
}

.skeleton {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--bg-tertiary) 25%,
    var(--bg-secondary) 50%,
    var(--bg-tertiary) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.card-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: all var(--transition-slow), filter var(--transition-medium);
  filter: blur(0);
}

.card-image.image-loaded {
  opacity: 1;
}

.picture-card:hover .card-image {
  filter: blur(8px);
  transform: scale(1.15);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    to bottom,
    transparent 50%,
    rgba(0, 0, 0, 0.3) 100%
  );
  pointer-events: none;
}

.card-info {
  padding: 12px 14px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.1), transparent);
  border: 1px solid rgba(255, 255, 255, 0.01);
  transition: background var(--transition-medium);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.card-title {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color var(--transition-fast);
  flex: 1;
  min-width: 0;
}

.picture-card:hover .card-title {
  color: var(--accent-primary);
}

.card-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.action-btn:hover {
  transform: translateY(-2px);
}

.action-btn svg {
  width: 14px;
  height: 14px;
}

.share-btn:hover {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.search-btn:hover {
  background: rgba(249, 115, 22, 0.15);
  color: var(--accent-primary);
}

.edit-btn:hover {
  background: rgba(34, 197, 94, 0.15);
  color: #22c55e;
}

.delete-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

.hover-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.hover-actions .action-btn {
  width: 38px;
  height: 38px;
}

.hover-actions .action-btn svg {
  width: 16px;
  height: 16px;
}

.card-hover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--card-overlay);
  opacity: 0;
  transition: opacity var(--transition-medium);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  pointer-events: none;
  z-index: 10;
}

.picture-card:hover .card-hover-overlay {
  opacity: 1;
}

.hover-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  pointer-events: auto;
}

.tags-section {
  width: 100%;
  display: flex;
  justify-content: center;
}

.tags-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.tag {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.18);
  padding: 5px 12px;
  border-radius: 6px;
  transition: all var(--transition-fast);
  letter-spacing: 0.3px;
}

.tag:hover {
  background: rgba(255, 255, 255, 0.22);
  border-color: rgba(255, 255, 255, 0.35);
}

.tag-more {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  color: white;
}

.category-section {
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-text {
  font-family: var(--font-body);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.65);
  font-weight: 400;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.view-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 28px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 8px;
  color: white;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
  letter-spacing: 0.5px;
}

.view-btn:hover {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(225, 112, 85, 0.35);
}

.btn-arrow {
  font-size: 12px;
  transition: transform var(--transition-fast);
}

.view-btn:hover .btn-arrow {
  transform: translateX(3px);
}

.delete-confirm-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  text-align: center;
}

.warning-icon {
  color: #ef4444;
  margin-bottom: 16px;
}

.confirm-text {
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.confirm-hint {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-tertiary);
  margin: 0;
}

.share-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.share-preview {
  width: 100%;
  max-height: 300px;
  object-fit: contain;
  border-radius: var(--radius-md);
}

.share-link {
  display: flex;
  gap: 12px;
}

.share-input {
  flex: 1;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
}

.copy-btn {
  padding: 12px 24px;
  background: var(--accent-primary);
  border: none;
  border-radius: var(--radius-sm);
  color: white;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.copy-btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 640px) {
  .card-actions {
    gap: 4px;
  }

  .action-btn {
    width: 28px;
    height: 28px;
  }

  .action-btn svg {
    width: 12px;
    height: 12px;
  }
}
</style>
