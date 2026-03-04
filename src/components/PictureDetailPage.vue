<template>
  <div id="pictureDetailPage">
    <button class="extend prev" @click="goBack">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M19 12H5M12 19l-7-7 7 7"/>
      </svg>
      返回
    </button>
    <div class="detail-layout">
      <div class="detail-main">
        <div class="image-viewer" @click="showFullscreen = true">
          <img 
            :src="pictureVO.url" 
            :alt="pictureVO.name"
            class="main-image"
          />
          <div class="image-shadow"></div>
          <button class="zoom-hint">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 5a5 5 0 100 10 5 5 0 000-10zM8.5 8.5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z"/>
              <path d="M14.5 14.5l-3-3m0 0a7 7 0 11-1.5-1.5m1.5 1.5l3 3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            </svg>
            点击放大预览
          </button>
        </div>
      </div>
      
      <aside class="detail-sidebar" style="margin-top: 28px;">
        <div class="info-card">
          <div class="author-row">
            <img :src="user.userAvatar" :alt="user.userName" class="author-avatar" />
            <div class="author-info">
              <span class="author-name">{{ user.userName }}</span>
              <span class="author-label">创作者</span>
            </div>
          </div>
          
          <h1 class="picture-title">{{ pictureVO.name }}</h1>
          
          <p class="picture-introduction" v-if="pictureVO.introduction">{{ pictureVO.introduction }}</p>
          
          <div class="meta-row" v-if="pictureVO.category || (pictureVO.tags && pictureVO.tags.length > 0)">
            <span class="category-tag" v-if="pictureVO.category">{{ pictureVO.category }}</span>
            <div class="tags-row" v-if="pictureVO.tags && pictureVO.tags.length > 0">
              <span v-for="tag in pictureVO.tags.slice(0, 8)" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
          
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">格式</span>
              <span class="stat-value">{{ pictureVO.picFormat }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">大小</span>
              <span class="stat-value">{{ formatSize(pictureVO.picSize) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">分辨率</span>
              <span class="stat-value">{{ pictureVO.picWidth }}×{{ pictureVO.picHeight }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">宽高比</span>
              <span class="stat-value">{{ pictureVO.picScale }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">创建时间</span>
              <span class="stat-value">{{ pictureVO.createTime }}</span>
            </div>
            <div class="stat-item" v-if="pictureVO.picColor">
              <span class="stat-label">主色调</span>
              <span class="stat-value color-value">
                <span class="color-swatch" :style="{ background: pictureVO.picColor }"></span>
                {{ pictureVO.picColor }}
              </span>
            </div>
          </div>
          
          <div class="action-row">
            <button class="action-btn action-btn--primary" @click="download">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              <span>下载</span>
            </button>
            <button class="action-btn" @click="doShare">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="18" cy="5" r="3"/>
                <circle cx="6" cy="12" r="3"/>
                <circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
              <span>分享</span>
            </button>
          </div>
          
          <div class="manage-row" v-if="canEdit || canDelete">
            <button v-if="canEdit" class="manage-btn" @click="doEdit">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M11.5 1.5l3 3-9 9H2.5v-3l9-9z"/>
              </svg>
              编辑
            </button>
            <button v-if="canDelete" class="manage-btn danger" @click="doDelete">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M5 2V1h6v1h4v1h-1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V3H1V2h4zm1 2v9h2V4H6zm4 0v9h2V4h-2z"/>
              </svg>
              删除
            </button>
          </div>
        </div>
      </aside>
    </div>
    
    <div class="similar-section" v-if="similarPictureList.length > 0">
      <h3 class="section-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        猜您喜欢
      </h3>
      <div class="similar-grid">
        <div 
          v-for="(item, index) in similarPictureList" 
          :key="item.id"
          class="similar-card"
          @click="goToDetail(item.id)"
          :style="{ animationDelay: `${index * 0.08}s` }"
        >
          <div class="similar-image-wrapper">
            <div class="skeleton" v-if="!item.loaded"></div>
            <img 
              :src="item.thumbUrl || item.fromUrl" 
              :alt="item.name"
              class="similar-img"
              @load="item.loaded = true"
              :class="{ loaded: item.loaded }"
            />
            <div class="similar-overlay">
              <div class="hover-content">
                <div class="tags-section" v-if="item.tags && item.tags.length > 0">
                  <div class="tags-wrapper">
                    <span 
                      v-for="(tag, idx) in (item.tags || []).slice(0, 3)" 
                      :key="idx" 
                      class="tag"
                    >
                      {{ tag }}
                    </span>
                  </div>
                </div>
                <div class="category-section" v-if="item.category">
                  <span class="category-text">{{ item.category }}</span>
                </div>
                <button class="view-btn" @click.stop="goToDetail(item.id)">
                  <span class="btn-text">前往</span>
                  <span class="btn-arrow">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <Teleport to="body">
      <Transition name="fullscreen">
        <div v-if="showFullscreen" class="fullscreen-viewer" @click="showFullscreen = false">
          <button class="close-fullscreen">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <img :src="pictureVO.url" :alt="pictureVO.name" class="fullscreen-image" />
        </div>
      </Transition>
    </Teleport>
    
    <AppModal v-model="showShareModal" title="分享图片">
      <div class="share-content">
        <img :src="pictureVO.url" class="share-preview" />
        <div class="share-link">
          <input type="text" :value="shareUrl" readonly class="share-input" />
          <button class="copy-btn" @click="copyLink">复制</button>
        </div>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, watchEffect, onMounted, onUnmounted, createVNode } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/common/request'
import { formatSize } from '@/common/formatUtil'
import { downloadImage } from '@/common/downloadUtil'
import { useUserLoginStore } from '@/stores/userLogin'
import { SPACE_PERMISSION_ENUM } from '@/common/SpacePermission'
import AppModal from '@/components/ui/AppModal.vue'
import { useBackgroundImageStore } from '@/stores/backgroundImage'
import { ExclamationCircleOutlined } from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'

const bgStore = useBackgroundImageStore()

const props = defineProps({
  id: {
    type: String,
    required: true,
    default: ''
  }
})

const route = useRoute()
const router = useRouter()

const goBack = () => {
  router.back()
}

const spaceId = ref(route.query.spaceId)
const pictureVO = ref({})
const user = ref({})
const similarPictureList = ref([])
const permissionList = ref([])
const showFullscreen = ref(false)
const showShareModal = ref(false)
const shareUrl = ref('')

const canEdit = computed(() => permissionList.value.includes(SPACE_PERMISSION_ENUM.PICTURE_EDIT))
const canDelete = computed(() => permissionList.value.includes(SPACE_PERMISSION_ENUM.PICTURE_DELETE))

onMounted(() => {
  window.scrollTo(0, 0)
})

watch(() => props.id, () => {
  similarPictureList.value = []
})

const loadPicture = async () => {
  const res = await request.get('/api/picture/get/id', { id: props.id })
  if (res?.code === 200) {
    pictureVO.value = res.data
    user.value = res.data.user || {}
    permissionList.value = res.data.permissions || []
    if (res.data.url) {
      bgStore.setImage(res.data.url)
    }
  }
}

watchEffect(async () => {
  await loadPicture()
  
  if (pictureVO.value?.tags?.length > 0) {
    const res = await request.post('/api/picture/get/similar/tag', {
      tags: pictureVO.value.tags,
      id: pictureVO.value.id
    })
    if (res?.code === 200) {
      similarPictureList.value = (res.data || []).map(item => ({
        ...item,
        loaded: false
      }))
    }
  }
})

const download = () => {
  downloadImage(pictureVO.value.url, pictureVO.value.name)
}

const doShare = () => {
  shareUrl.value = `${window.location.protocol}//${window.location.host}/picture/${props.id}`
  showShareModal.value = true
}

const copyLink = async () => {
  await navigator.clipboard.writeText(shareUrl.value)
  alert('链接已复制')
}

const doEdit = () => {
  const path = spaceId.value 
    ? `/uploadPicture?id=${pictureVO.value.id}&spaceId=${spaceId.value}`
    : `/uploadPicture?id=${pictureVO.value.id}`
  router.push(path)
}

const doDelete = () => {
  Modal.confirm({
    title: '确认删除',
    icon: createVNode(ExclamationCircleOutlined),
    content: '确定要删除这张图片吗？此操作不可恢复。',
    okText: '确认删除',
    cancelText: '取消',
    centered: true,
    onOk: deletePicture,
    okButtonProps: {
      danger: true
    }
  })
}

const deletePicture = async () => {
  const res = await request.post('/api/picture/delete', { id: props.id })
  if (res?.code === 200) {
    message.success('删除成功')
    if (spaceId.value) {
      router.replace(`/space/${spaceId.value}`)
    } else {
      router.replace('/')
    }
  } else {
    message.error('删除失败：' + (res?.message || '未知错误'))
  }
}

const goToDetail = (id) => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  router.push(`/picture/${id}`)
}
</script>

<style scoped>
#pictureDetailPage {
  min-height: calc(100vh - 150px);
  position: relative;
}

.extend.prev {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  transition: all var(--transition-fast);
  margin-bottom: 16px;
}

.extend.prev:hover {
  background: var(--bg-tertiary);
  color: var(--accent-primary);
  border-color: var(--accent-primary);
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 40px;
  animation: fadeIn 0.6s ease;
  max-width: 1800px;
  margin: 0 auto;
}

.detail-main {
  display: grid;
  place-items: center;
  align-self: start;
}

.detail-sidebar {
  width: 420px;
  flex-shrink: 0;
  align-self: start;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.image-viewer {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--bg-secondary);
  max-width: 100%;
  max-height: 70vh;
  display: flex;
  justify-content: center;
}

.main-image {
  max-width: 100%;
  max-height: 70vh;
  width: auto;
  height: auto;
  object-fit: contain;
  flex-shrink: 0;
  transform-origin: center center;
  transition: transform 0.5s ease;
}

.image-viewer:hover .main-image {
  transform: scale(1.02);
}

.image-shadow {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(to top, var(--bg-primary), transparent);
  pointer-events: none;
}

.zoom-hint {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 20px;
  color: white;
  font-family: var(--font-body);
  font-size: 13px;
  cursor: pointer;
  transition: all var(--transition-fast);
  opacity: 0;
}

.image-viewer:hover .zoom-hint {
  opacity: 1;
}

.zoom-hint:hover {
  background: rgba(0, 0, 0, 0.8);
}

.similar-section {
  padding: 24px;
  background: transparent;
  border-radius: var(--radius-lg);
  margin-top: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 20px 0;
}

.section-title svg {
  color: var(--accent-primary);
}

.similar-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

@media (max-width: 1400px) {
  .similar-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .similar-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

@media (max-width: 640px) {
  .similar-grid {
    grid-template-columns: 1fr;
  }
}

.similar-card {
  position: relative;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: transparent;
  transition: all var(--transition-medium);
  cursor: pointer;
  animation: slideUp 0.5s ease forwards;
  opacity: 0;
}

.similar-card:hover {
  transform: translateY(-4px);
  border-color: rgba(255, 255, 255, 0.15);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.similar-image-wrapper {
  position: relative;
  width: 100%;
  padding-bottom: 75%;
  overflow: hidden;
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

.similar-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: all var(--transition-slow), filter var(--transition-medium);
}

.similar-img.loaded {
  opacity: 1;
}

.similar-card:hover .similar-img {
  filter: blur(8px);
  transform: scale(1.15);
}

.similar-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity var(--transition-medium);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  pointer-events: none;
}

.similar-card:hover .similar-overlay {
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

.detail-sidebar {
  width: 340px;
  flex-shrink: 0;
  height: fit-content;
}

.info-card {
  background: transparent;
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.author-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-color);
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.author-name {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.author-label {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
}

.picture-title {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  line-height: 1.3;
}

.picture-introduction {
  font-family: var(--font-body);
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.5;
  margin: 0;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.category-tag {
  padding: 4px 10px;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  padding: 4px 10px;
  background: rgba(249, 115, 22, 0.1);
  color: var(--accent-primary);
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 14px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-label {
  font-size: 11px;
  color: var(--text-tertiary);
}

.stat-value {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
}

.color-value {
  display: flex;
  align-items: center;
  gap: 6px;
}

.color-swatch {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid var(--border-color);
}

.action-row {
  display: flex;
  gap: 10px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.1) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  border-color: rgba(255, 255, 255, 0.25) !important;
}

.action-btn--primary {
  background: rgba(255, 255, 255, 0.15) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  color: rgba(255, 255, 255, 0.9) !important;
}

.action-btn--primary:hover {
  background: rgba(255, 255, 255, 0.25) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
  transform: translateY(-1px);
}

.manage-row {
  display: flex;
  gap: 10px;
}

.manage-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: 12px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.manage-btn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.manage-btn.danger {
  color: #ef4444;
}

.manage-btn.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
}

.tags-section, .category-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tags-label, .category-label {
  font-size: 13px;
  color: var(--text-tertiary);
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-base);
  text-decoration: none;
}

.action-btn:hover {
  background: var(--bg-tertiary);
  border-color: var(--text-tertiary);
  color: var(--text-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.action-btn--primary {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

.action-btn--primary:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.action-btn svg {
  flex-shrink: 0;
}

.brand-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;
  background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  margin-top: 24px;
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
  border-radius: var(--radius-md);
  color: white;
  flex-shrink: 0;
}

.brand-icon svg {
  width: 28px;
  height: 28px;
}

.brand-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.brand-title {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.brand-tagline {
  font-size: 13px;
  color: var(--text-tertiary);
}

.brand-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  color: var(--text-tertiary);
  transition: all var(--transition-base);
}

.brand-link:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.fullscreen-viewer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  cursor: zoom-out;
}

.close-fullscreen {
  position: absolute;
  top: 20px;
  right: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.close-fullscreen:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(90deg);
}

.fullscreen-image {
  max-width: 95vw;
  max-height: 95vh;
  object-fit: contain;
  animation: zoomIn 0.3s ease;
}

@keyframes zoomIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.fullscreen-enter-active,
.fullscreen-leave-active {
  transition: all 0.3s ease;
}

.fullscreen-enter-from,
.fullscreen-leave-to {
  opacity: 0;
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

@media (max-width: 1400px) {
  .detail-layout {
    grid-template-columns: 1fr 380px;
    gap: 24px;
  }
  
  .detail-sidebar {
    width: 380px;
  }
}

@media (max-width: 1200px) {
  .detail-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .detail-main {
    min-height: auto;
  }
  
  .detail-sidebar {
    width: 100%;
    max-width: 500px;
    margin: 0 auto;
  }
}

@media (max-width: 1024px) {
  .detail-layout {
    gap: 24px;
  }
  
  .detail-sidebar {
    position: static;
  }
  
  .similar-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 640px) {
  .detail-layout {
    gap: 16px;
  }
  
  .similar-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  
  .action-buttons {
    flex-wrap: wrap;
  }
}
</style>