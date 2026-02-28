<template>
  <div id="batchEditModal">
    <AppModal v-model="visible" title="批量修改" size="medium">
      <div class="form-section">
        <div class="section-card">
          <div class="card-header">
            <h3 class="card-title">
              <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              图片信息
            </h3>
            <p class="card-desc">完善图片信息，便于管理和检索</p>
          </div>
          
          <div class="card-body">
            <div class="form-group">
              <label class="form-label">
                名称
                <span class="form-hint">使用 {序号} 批量命名，如: 图片{1} → 图片1, 图片2...</span>
              </label>
              <AppInput 
                v-model="localFormData.name" 
                placeholder="名称{序号}  比如name{序号} -> name{1}....name{2}"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">简述</label>
              <AppInput 
                v-model="localFormData.introduction" 
                placeholder="描述这张图片的内容、风格或创作灵感..."
                textarea
                :rows="3"
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">分类</label>
              <AppSelect
                v-model="localFormData.category"
                :options="categoryOptions"
                placeholder="选择或输入分类"
                clearable
                allow-create
              />
            </div>
            
            <div class="form-group">
              <label class="form-label">标签</label>
              <div class="tags-input">
                <span v-for="(tag, index) in localFormData.tags" :key="index" class="tag-item">
                  {{ tag }}
                  <button @click="removeTag(index)" class="tag-remove">×</button>
                </span>
                <div class="tag-input-wrapper">
                  <select v-model="selectedTag" @change="addTag" class="tag-select">
                    <option value="">选择已有标签</option>
                    <option v-for="tag in tagOptions" :key="tag.value" :value="tag.value">
                      {{ tag.label }}
                    </option>
                  </select>
                  <input 
                    v-model="newTag" 
                    @keydown.enter="addCustomTag"
                    placeholder="或输入新标签"
                    class="tag-input"
                  />
                </div>
              </div>
            </div>
            
            <AppButton type="primary" block @click="handleSubmit">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                <polyline points="17 21 17 13 7 13 7 21"/>
                <polyline points="7 3 7 8 15 8"/>
              </svg>
              保存并提交
            </AppButton>
          </div>
        </div>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import request from '@/common/request'
import AppModal from '@/components/ui/AppModal.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps({
  onSubmit: {
    type: Function,
    default: () => {},
    required: true
  },
  formData: {
    type: Object,
    default: () => ({}),
    required: true
  }
})

const visible = ref(false)
const categoryOptions = ref([])
const tagOptions = ref([])
const selectedTag = ref('')
const newTag = ref('')

const localFormData = ref({
  name: '',
  introduction: '',
  category: '',
  tags: []
})

const addCustomTag = () => {
  if (newTag.value && !localFormData.value.tags.includes(newTag.value)) {
    localFormData.value.tags.push(newTag.value)
    newTag.value = ''
  }
}

watch(() => props.formData, (newVal) => {
  Object.assign(localFormData.value, newVal)
}, { immediate: true, deep: true })

const openModal = () => {
  visible.value = true
}

const closeModal = () => {
  visible.value = false
}

const addTag = () => {
  if (selectedTag.value && !localFormData.value.tags.includes(selectedTag.value)) {
    localFormData.value.tags.push(selectedTag.value)
  }
  selectedTag.value = ''
}

const removeTag = (index) => {
  localFormData.value.tags.splice(index, 1)
}

const handleSubmit = () => {
  props.onSubmit(localFormData.value)
}

const loadOptions = async () => {
  const res = await request.get('/api/picture/get/recommend')
  if (res?.code === 200) {
    const categories = res.data.categories || []
    const tags = res.data.tags || []
    
    categoryOptions.value = categories.map(c => ({ label: c, value: c }))
    tagOptions.value = tags.map(t => ({ label: t, value: t }))
  }
}

onMounted(() => {
  loadOptions()
})

defineExpose({
  openModal,
  closeModal
})
</script>

<style scoped>
.form-section {
  animation: fadeInUp 0.4s ease;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.section-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.icon {
  font-size: 22px;
}

.card-desc {
  font-size: 14px;
  color: var(--text-tertiary);
  margin: 0;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.form-hint {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-tertiary);
}

.tags-input {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  min-height: 48px;
  align-items: center;
}

.tag-input-wrapper {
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
  min-width: 120px;
}

.tag-select:focus {
  border-color: var(--accent-primary);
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

.tags-input {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  min-height: 48px;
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

.tag-select {
  flex: 1;
  min-width: 120px;
  padding: 4px;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
}

.card-icon {
  width: 18px;
  height: 18px;
  margin-right: 8px;
  vertical-align: middle;
}

.btn-icon {
  width: 18px;
  height: 18px;
  margin-right: 6px;
  vertical-align: middle;
}
</style>
