<template>
  <div class="picture-list-page">
    <div class="picture-grid" v-if="pictureList.length > 0">
      <PictureCard 
        v-for="(item, index) in pictureList" 
        :key="item.id" 
        :picture="item"
        :space-id="props.spaceId"
        :is-private="props.isPrivate"
        :can-viewer="props.canViewer"
        :can-edit="props.canEdit"
        :can-delete="props.canDelete"
        :load-data="props.loadData"
        :show-title="props.showTitle"
        class="grid-item"
        :style="{ animationDelay: `${index * 0.08}s` }"
        @share="handleShare"
      />
    </div>
    
    <div v-else-if="!loading" class="empty-state">
      <svg class="empty-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      <p class="empty-text">暂无图片</p>
      <p class="empty-hint">上传图片开始使用图库</p>
    </div>

    <div v-if="loading" class="loading-grid">
      <div v-for="n in 8" :key="n" class="skeleton-card">
        <div class="skeleton-image"></div>
        <div class="skeleton-title"></div>
      </div>
    </div>
    <ShareModal ref="shareModalRef" :picture-url="currentUrl" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import PictureCard from './PictureCard.vue'
import ShareModal from './ShareModal.vue'

const shareModalRef = ref()
const currentUrl = ref('')

const openShareModal = (url) => {
  currentUrl.value = url
  if (shareModalRef.value) {
    shareModalRef.value.openModal()
  }
}

const handleShare = (url) => {
  openShareModal(url)
}

defineExpose({
  openShareModal
})

const props = defineProps({
  data: {
    type: Array,
    default: () => [],
    required: true
  },
  loading: {
    type: Boolean,
    default: true,
    required: true
  },
  isPrivate: {
    type: Boolean,
    default: false,
    required: false
  },
  loadData: {
    type: Function,
    default: () => {},
    required: false
  },
  spaceId: {
    type: String,
    default: '',
    required: false
  },
  canDelete: {
    type: Boolean,
    default: false,
    required: false
  },
  canUpload: {
    type: Boolean,
    default: false,
    required: false
  },
  canViewer: {
    type: Boolean,
    default: false,
    required: false
  },
  canEdit: {
    type: Boolean,
    default: false,
    required: false
  },
  canManager: {
    type: Boolean,
    default: false,
    required: false
  },
  showTitle: {
    type: Boolean,
    default: true
  }
})

const pictureList = ref([])

watch(() => props.data, () => {
  pictureList.value = props.data
}, { immediate: true })
</script>

<style scoped>
.picture-list-page {
  width: 100%;
}

.picture-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.grid-item {
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 1400px) {
  .picture-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1024px) {
  .picture-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
}

@media (max-width: 640px) {
  .picture-grid {
    grid-template-columns: 1fr;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.empty-icon {
  margin-bottom: 16px;
  color: var(--text-tertiary);
  opacity: 0.4;
}

.empty-text {
  font-family: var(--font-body);
  font-size: 18px;
  color: var(--text-tertiary);
  margin: 0;
}

.empty-hint {
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-tertiary);
  margin: 8px 0 0 0;
  opacity: 0.7;
}

.loading-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.skeleton-card {
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.skeleton-image {
  width: 100%;
  padding-bottom: 75%;
  background: linear-gradient(
    90deg,
    var(--bg-tertiary) 25%,
    var(--bg-secondary) 50%,
    var(--bg-tertiary) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-title {
  height: 20px;
  margin: 14px 16px;
  background: var(--bg-tertiary);
  border-radius: 4px;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
