<template>
  <div id="searchComponents">
    <div class="search-panel">
      <div class="search-row">
        <AppInput 
          v-model="localParams.searchText" 
          placeholder="请输入关键词"
          @keydownEnter="handleSearch"
        >
          <template #prefix>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </template>
        </AppInput>
        
        <AppInput 
          v-model="localParams.name" 
          placeholder="请输入名称"
          @keydownEnter="handleSearch"
        />
        
        <AppSelect
          v-model="localParams.category"
          :options="categoryOptions"
          placeholder="选择或输入分类"
          clearable
          allow-create
        />
        
        <div class="tags-select">
          <div class="selected-tags" v-if="localParams.tags && localParams.tags.length > 0">
            <span v-for="(tag, index) in localParams.tags" :key="index" class="selected-tag">
              {{ tag }}
              <button @click="removeTag(index)" class="tag-remove">×</button>
            </span>
          </div>
          <div class="tag-input-wrapper">
            <AppSelect
              v-model="selectedTag"
              :options="tagOptions"
              placeholder="请选择标签"
              @change="addTag"
            />
            <input 
              v-model="newTag" 
              @keydown.enter="addCustomTag"
              @keydown.enter.stop="handleSearch"
              placeholder="或输入新标签"
              class="tag-input"
            />
          </div>
        </div>
          
          <div class="search-actions">
            <AppButton type="secondary" @click="handleSearch">
              搜索
            </AppButton>
            <AppButton type="secondary" @click="handleReset">
              重置
            </AppButton>
          </div>
        </div>
        
        <Transition name="fade">
        <div class="search-row advanced-row" v-if="showAdvanced">
          <AppInput 
            v-model="localParams.picWidth" 
            type="number"
            placeholder="宽度"
            @keydown.enter="handleSearch"
          />
          
          <AppInput 
            v-model="localParams.picHeight" 
            type="number"
            placeholder="高度"
            @keydown.enter="handleSearch"
          />
          
          <AppDatePicker
            v-model="dateRange"
            label="编辑时间"
          />
        </div>
      </Transition>
    </div>
    
    <button class="advanced-toggle" @click="showAdvanced = !showAdvanced">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline :points="showAdvanced ? '18 15 12 9 6 15' : '6 9 12 15 18 9'"/>
      </svg>
      {{ showAdvanced ? '收起' : '高级' }}
    </button>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import dayjs from 'dayjs'
import request from '@/common/request'
import AppInput from '@/components/ui/AppInput.vue'
import AppSelect from '@/components/ui/AppSelect.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppDatePicker from '@/components/ui/AppDatePicker.vue'

const props = defineProps({
  searchParams: {
    type: Object,
    required: true
  },
  doSearch: {
    type: Function,
    required: true
  },
  doReset: {
    type: Function,
    required: true
  }
})

const localParams = reactive({
  searchText: '',
  name: '',
  category: '',
  tags: [],
  picWidth: undefined,
  picHeight: undefined,
  startEditTime: '',
  endEditTime: ''
})

const categoryOptions = ref([])
const tagOptions = ref([])
const dateRange = ref([])
const selectedTag = ref('')
const newTag = ref('')
const showAdvanced = ref(false)

watch(selectedTag, (newVal) => {
  if (newVal && !localParams.tags.includes(newVal)) {
    localParams.tags = [...localParams.tags, newVal]
  }
  selectedTag.value = ''
})

const addCustomTag = () => {
  if (newTag.value && !localParams.tags.includes(newTag.value)) {
    localParams.tags = [...localParams.tags, newTag.value]
    newTag.value = ''
  }
}

watch(() => props.searchParams, (newParams) => {
  Object.assign(localParams, newParams)
}, { immediate: true, deep: true })

watch(dateRange, (range) => {
  if (range && range.length >= 2 && range[0] && range[1]) {
    localParams.startEditTime = dayjs(range[0]).startOf('day').format('YYYY-MM-DD HH:mm:ss')
    localParams.endEditTime = dayjs(range[1]).endOf('day').format('YYYY-MM-DD HH:mm:ss')
  } else {
    localParams.startEditTime = ''
    localParams.endEditTime = ''
  }
})

const getRecommendCategoryAndTag = async () => {
  const res = await request.get('/api/picture/get/recommend')
  if (res?.code === 200) {
    const categories = res.data.categories || []
    const tags = res.data.tags || []
    
    categoryOptions.value = categories.map(c => ({ label: c, value: c }))
    tagOptions.value = tags.map(t => ({ label: t, value: t }))
  }
}

const removeTag = (index) => {
  localParams.tags.splice(index, 1)
}

const handleSearch = () => {
  props.doSearch({ ...localParams })
}

const handleReset = () => {
  Object.keys(localParams).forEach(key => {
    if (key === 'tags') {
      localParams[key] = []
    } else {
      localParams[key] = key === 'searchParams' ? undefined : ''
    }
  })
  dateRange.value = []
  props.doReset()
}

onMounted(() => {
  getRecommendCategoryAndTag()
})
</script>

<style scoped>
#searchComponents {
  margin-bottom: 24px;
}

.search-panel {
  background: transparent;
  border: none;
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-panel :deep(.app-input__wrapper) {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.search-panel :deep(.app-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.25);
}

.search-panel :deep(.app-input__field)::placeholder {
  color: rgba(255, 255, 255, 0.7) !important;
}

.search-panel :deep(.app-select__wrapper) {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.search-panel :deep(.app-select__value) {
  color: var(--text-tertiary);
}

.search-panel :deep(.app-select__value--placeholder) {
  color: rgba(255, 255, 255, 0.7) !important;
}

.search-panel :deep(.app-select__value:not(.app-select__value--placeholder)) {
  color: var(--text-primary) !important;
}

.search-panel :deep(.app-select__wrapper) {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.search-panel :deep(.app-select__wrapper:hover) {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.25);
}

.search-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: flex-start;
}

.search-row > * {
  flex: 1;
  min-width: 180px;
}

.tags-select {
  flex: 2;
  min-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: relative;
}

.selected-tags {
  position: absolute;
  top: -28px;
  left: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.selected-tag {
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

.tag-input-wrapper {
  display: flex;
  gap: 12px;
  align-items: stretch;
}

.tag-input-wrapper .app-select,
.tag-input-wrapper .tag-input {
  flex: 1;
}

.tag-input-wrapper .app-select:deep(.app-select__wrapper) {
  height: 100%;
  min-height: 42px;
}

.tag-input-wrapper :deep(.app-select__label) {
  display: none;
}

.tag-input-wrapper .tag-input {
  flex: 1;
  min-height: 42px;
  height: 100%;
  padding: 10px 14px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  outline: none;
}

.tag-input-wrapper .tag-input:focus {
  border-color: var(--accent-primary);
}

.tag-input-wrapper .tag-input::placeholder {
  color: rgba(255, 255, 255, 0.7);
}

.search-actions {
  display: flex;
  gap: 12px;
  flex: 0 0 auto !important;
  min-width: auto;
}

.advanced-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 8px 16px;
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  font-family: var(--font-body);
  font-size: 13px;
  cursor: pointer;
  transition: color var(--transition-fast);
}

.advanced-toggle:hover {
  color: var(--accent-primary);
}

.advanced-row {
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 640px) {
  .search-row {
    flex-direction: column;
  }
  
  .search-row > * {
    width: 100%;
  }
  
  .search-actions {
    width: 100%;
  }
  
  .search-actions :deep(.app-button) {
    flex: 1;
  }
}
</style>