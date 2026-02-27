<template>
  <div id="shareModal">
    <AppModal v-model="visible" title="分享图片">
      <div class="share-content" v-if="pictureUrl">
        <div class="share-section">
          <label class="share-label">分享链接</label>
          <div class="share-link-input">
            <input 
              type="text" 
              :value="pictureUrl" 
              readonly 
              class="link-input"
            />
            <button class="copy-btn" @click="copyLink">
              {{ copied ? '已复制!' : '复制' }}
            </button>
          </div>
        </div>
        
        <div class="share-section" v-if="pictureUrl">
          <label class="share-label">手机扫码查看</label>
          <div class="qrcode-wrapper">
            <div class="qrcode-placeholder">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="qrcode-icon">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
                <line x1="12" y1="18" x2="12.01" y2="18"/>
              </svg>
              <span class="qrcode-text">{{ pictureUrl }}</span>
            </div>
          </div>
        </div>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AppModal from '@/components/ui/AppModal.vue'

const props = defineProps({
  pictureUrl: {
    type: String,
    default: ''
  }
})

const visible = ref(false)
const copied = ref(false)

const openModal = () => {
  visible.value = true
  copied.value = false
}

const closeModal = () => {
  visible.value = false
}

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(props.pictureUrl)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (err) {
    console.error('复制失败:', err)
  }
}

defineExpose({
  openModal
})
</script>

<style scoped>
.share-content {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.share-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.share-label {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.share-link-input {
  display: flex;
  gap: 12px;
}

.link-input {
  flex: 1;
  padding: 14px 16px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
}

.copy-btn {
  padding: 14px 24px;
  background: var(--accent-primary);
  border: none;
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: white;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.copy-btn:hover {
  transform: translateY(-2px);
}

.qrcode-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
}

.qrcode-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.qrcode-icon {
  font-size: 48px;
}

.qrcode-text {
  font-size: 12px;
  color: var(--text-tertiary);
  word-break: break-all;
  text-align: center;
  max-width: 200px;
}
</style>
