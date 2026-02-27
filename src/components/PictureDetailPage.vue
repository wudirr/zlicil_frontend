<template>
  <div id="pictureDetailPage">
    <div class="detail-layout">
      <div class="detail-main">
        <div class="image-viewer">
          <div class="image-container" @click="showFullscreen = true">
            <img 
              :src="pictureVO.url" 
              :alt="pictureVO.name"
              class="main-image"
            />
            <div class="image-shadow"></div>
          </div>
          <button class="zoom-hint">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 5a5 5 0 100 10 5 5 0 000-10zM8.5 8.5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z"/>
              <path d="M14.5 14.5l-3-3m0 0a7 7 0 11-1.5-1.5m1.5 1.5l3 3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            </svg>
            点击放大预览
          </button>
        </div>
      </div>
      
      <aside class="detail-sidebar">
        <div class="info-card">
          <div class="author-section">
            <img :src="user.userAvatar" :alt="user.userName" class="author-avatar" />
            <div class="author-info">
              <span class="author-name">{{ user.userName }}</span>
              <span class="author-label">创作者</span>
            </div>
          </div>
          
          <h1 class="picture-title">{{ pictureVO.name }}</h1>
          <p class="picture-introduction">{{ pictureVO.introduction || '暂无简介' }}</p>
          
          <div class="info-tags" v-if="pictureVO.tags && pictureVO.tags.length > 0">
            <span class="info-label">标签</span>
            <div class="info-tags-list">
              <span v-for="tag in pictureVO.tags" :key="tag" class="info-tag">{{ tag }}</span>
            </div>
          </div>
          
          <div class="info-category" v-if="pictureVO.category">
            <span class="info-label">分类</span>
            <span class="info-category-tag">{{ pictureVO.category }}</span>
          </div>
          
          <div class="info-stats">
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
              <span class="stat-value">{{ pictureVO.picWidth }} × {{ pictureVO.picHeight }}</span>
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
          
          <div class="action-buttons">
            <button class="action-btn action-btn--primary" @click="download">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              <span>下载</span>
            </button>
            <button class="action-btn" @click="doShare">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="18" cy="5" r="3"/>
                <circle cx="6" cy="12" r="3"/>
                <circle cx="18" cy="19" r="3"/>
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
              </svg>
              <span>分享</span>
            </button>
            <a href="https://github.com/wudirr" target="_blank" class="action-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
              <span>赞助</span>
            </a>
          </div>
          
          <div class="management-buttons" v-if="canEdit || canDelete">
            <button v-if="canEdit" class="manage-btn" @click="doEdit">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M11.5 1.5l3 3-9 9H2.5v-3l9-9z"/>
              </svg>
              编辑
            </button>
            <button v-if="canDelete" class="manage-btn danger" @click="doDelete">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M5 2V1h6v1h4v1h-1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V3H1V2h4zm1 2v9h2V4H6zm4 0v9h2V4h-2z"/>
              </svg>
              删除
            </button>
          </div>
          
          <div class="brand-card">
            <div class="brand-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                <path d="M21 15l-5-5L5 21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="brand-text">
              <div class="brand-title">视觉艺术馆</div>
              <div class="brand-tagline">AI智能视觉识别 · 高清艺术画廊</div>
            </div>
            <a href="https://github.com/wudirr" target="_blank" class="brand-link">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
              </svg>
            </a>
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
import { ref, computed, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import request from '@/common/request'
import { formatSize } from '@/common/formatUtil'
import { downloadImage } from '@/common/downloadUtil'
import { useUserLoginStore } from '@/stores/userLogin'
import { SPACE_PERMISSION_ENUM } from '@/common/SpacePermission'
import AppModal from '@/components/ui/AppModal.vue'

const props = defineProps({
  id: {
    type: String,
    required: true,
    default: ''
  }
})

const route = useRoute()
const router = useRouter()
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

watch(() => props.id, () => {
  similarPictureList.value = []
})

const loadPicture = async () => {
  const res = await request.get('/api/picture/get/id', { id: props.id })
  if (res?.code === 200) {
    pictureVO.value = res.data
    user.value = res.data.user || {}
    permissionList.value = res.data.permissions || []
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
  if (confirm('确定要删除这张图片吗？')) {
    deletePicture()
  }
}

const deletePicture = async () => {
  const res = await request.post('/api/picture/delete', { id: props.id })
  if (res?.code === 200) {
    if (spaceId.value) {
      router.replace(`/space/${spaceId.value}`)
    } else {
      router.replace('/')
    }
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
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 40px;
  animation: fadeIn 0.6s ease;
  max-width: 1800px;
  margin: 0 auto;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 32px;
  min-width: 0;
}

.image-viewer {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--bg-secondary);
}

.image-container {
  position: relative;
  cursor: zoom-in;
  width: 100%;
}

.main-image {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 0.5s ease;
}

.image-container:hover .main-image {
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
  background: var(--bg-secondary);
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
  background: var(--bg-secondary);
  box-shadow: var(--shadow-sm);
  transition: all var(--transition-medium);
  cursor: pointer;
  animation: slideUp 0.5s ease forwards;
  opacity: 0;
}

.similar-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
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
  background: var(--card-overlay);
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
  height: fit-content;
}

.info-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.author-section {
  display: flex;
  align-items: center;
  gap: 14px;
}

.author-avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-color);
}

.author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.author-name {
  font-family: var(--font-body);
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.author-label {
  font-size: 12px;
  color: var(--text-tertiary);
}

.picture-title {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
  line-height: 1.3;
}

.picture-introduction {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0;
}

.info-tags {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-label {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-tertiary);
}

.info-tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.info-tag {
  padding: 6px 14px;
  background: rgba(249, 115, 22, 0.1);
  color: var(--accent-primary);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.info-category {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}

.info-category-tag {
  padding: 6px 14px;
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.info-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  padding: 20px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-tertiary);
}

.stat-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.color-value {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-swatch {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid var(--border-color);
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

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 6px 14px;
  background: rgba(225, 112, 85, 0.1);
  color: var(--accent-primary);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.category-tag {
  display: inline-flex;
  padding: 6px 14px;
  background: rgba(116, 185, 255, 0.15);
  color: #74b9ff;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  width: fit-content;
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
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-primary) 100%);
  border-color: var(--accent-primary);
  color: white;
  box-shadow: 0 4px 12px rgba(249, 115, 22, 0.25);
}

.action-btn--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(249, 115, 22, 0.35);
}

.action-btn svg {
  flex-shrink: 0;
}

.management-buttons {
  display: flex;
  gap: 12px;
}

.manage-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-family: var(--font-body);
  font-size: 13px;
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
    grid-template-columns: 1fr 300px;
    gap: 24px;
  }
}

@media (max-width: 1200px) {
  .detail-layout {
    grid-template-columns: 1fr 280px;
    gap: 20px;
  }
}

@media (max-width: 1024px) {
  .detail-layout {
    grid-template-columns: 1fr;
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
