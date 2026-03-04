<template>
  <div id="homeView">
    <div class="title">
      <Motion 
        as="h1" 
        :initial="{ opacity: 0, y: 30 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ duration: 0.8, ease: 'easeOut' }"
        class="title-text"
      >
        <span 
          v-for="(char, index) in titleChars" 
          :key="index"
          class="title-char"
          :style="{ animationDelay: `${index * 0.08}s` }"
        >{{ char }}</span>
      </Motion>
    </div>
    <PictureListPage :data="data" :loading="loading" :show-title="false" />
    <div class="filter-wrapper">
      <div class="filter-bar">
        <div class="filter-item search-box">
          <AppInput 
            v-model="category" 
            placeholder="搜索壁纸..."
            size="small"
            @keydownEnter="onSearch"
          >
            <template #prefix>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </template>
            <template #suffix>
              <AppButton type="primary" size="small" @click="onSearch">
                搜索
              </AppButton>
            </template>
          </AppInput>
        </div>
<div class="filter-item category-dropdown">
        <a-select
          v-model:value="activeKey"
          style="width: 140px"
          size="small"
          @change="onChange"
          :get-popup-container="(trigger) => trigger.parentElement"
        >
          <a-select-option v-for="c in categoryList" :key="c" :value="c">
            {{ c }}
          </a-select-option>
        </a-select>
      </div>
      <div class="filter-item tags-dropdown">
        <a-select
          v-model:value="selectedTags"
          mode="multiple"
          placeholder="选择标签"
          style="min-width: 200px"
          size="small"
          @change="handleTagsChange"
          :get-popup-container="(trigger) => trigger.parentElement"
        >
            <a-select-option v-for="tag in tagList" :key="tag" :value="tag">
              {{ tag }}
            </a-select-option>
          </a-select>
        </div>
      </div>
    </div>
    <div class="pagination-wrapper">
      <AppPagination 
        :current="searchParams.current" 
        :pageSize="searchParams.pageSize" 
        :total="total"
        @change="pageChange" 
      />
    </div>
  </div>
</template>

<script setup>
import { Motion } from '@oku-ui/motion'
import request from '@/common/request';
import PictureListPage from '@/components/PictureListPage.vue';
import AppInput from '@/components/ui/AppInput.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppPagination from '@/components/ui/AppPagination.vue';
import { message } from 'ant-design-vue';
import { onMounted, ref, computed, h, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
const router = useRouter();
const route = useRoute();
const activeKey = ref('默认');
const selectedTags = ref([]);
const data = ref([
  {
    "category": "",
    "id": 0,
    "introduction": "",
    "name": "",
    "tags": [],
    "url": ""
  }
]);
const category = ref('');
const titleText = '开启你的壁纸之旅';
const titleChars = computed(() => titleText.split(''));
const categoryList = ref([]);
const tagList = ref([]);
const total = ref('');
const loading = ref(true);
const searchParams = reactive({
  "category": "",
  "current": 1,
  "id": '',
  "pageSize": 12,
  "searchText": "",
  "sortField": "reviewTime",
  "sortOrder": "descend",
  "tags": [],
  "userId": ''
})
const pageChange = (page, pageSize) => {
  searchParams.current = page;
  searchParams.pageSize = pageSize;
  searchParams.category = activeKey.value === '默认' ? '' : activeKey.value
  scrollToTop();
  updateUrl();
  loadData();
}
const loadData = async () => {
  const res = await request.post('/api/picture/get/list/vo', searchParams)
  if (res?.code === 200) {
    data.value = res.data.records;
    total.value = res.data.total;
    loading.value = false;
  } else {
    message.error(`查询失败:${res?.message}`);
  }
}
onMounted(async () => {
  const res = await request.get('/api/picture/get/recommend');
  if (res?.code === 200) {
    categoryList.value = res.data.categories || [];
    categoryList.value.unshift('默认')
    tagList.value = res.data.tags || [];
  } else {
    message.error(`查询分类失败${res.message}`);
  }
  
  const { page, category: urlCategory, tags } = route.query;
  
  if (urlCategory) {
    category.value = urlCategory;
    activeKey.value = urlCategory;
    searchParams.category = urlCategory;
  }
  
  if (tags) {
    selectedTags.value = tags.split(',');
    searchParams.tags = selectedTags.value;
  }
  
  if (page) {
    searchParams.current = parseInt(page) || 1;
  }
  
  loadData();
})
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const updateUrl = () => {
  const query = {};
  if (searchParams.current > 1) {
    query.page = searchParams.current;
  }
  const currentCategory = activeKey.value === '默认' ? '' : activeKey.value;
  if (currentCategory) {
    query.category = currentCategory;
  }
  if (selectedTags.value.length > 0) {
    query.tags = selectedTags.value.join(',');
  }
  router.replace({ query });
}

const onSearch = () => {
  searchParams.current = 1;
  searchParams.category = category.value;
  activeKey.value = category.value;
  scrollToTop();
  updateUrl();
  loadData();
}
const onChange = (activeKey) => {
  if (activeKey === '默认') {
    activeKey = '';
  }
  scrollToTop();
  updateUrl();
  changeLoadData(activeKey);
}
const changeLoadData = async (category) => {
  searchParams.current = 1;
  const res = await request.post('/api/picture/get/list/vo', {
    ...searchParams,
    category: category === '默认' ? '' : category
  })
  if (res?.code === 200) {
    data.value = res.data.records;
    total.value = res.data.total;
    loading.value = false;
    console.log(data.value);
  } else {
    message.error(`查询失败:${res?.message}`);
  }
}
const tagChange = () => {
  searchParams.tags = [];
  selectTags.value.forEach((flag, index) => {
    if (flag) {
      searchParams.tags.push(tagList.value[index]);
    }
  })
  changeLoadData(activeKey.value);
}

const handleTagChange = (index, checked) => {
  selectTags.value[index] = checked
  tagChange()
}

const handleTagsChange = (tags) => {
  searchParams.tags = tags
  searchParams.current = 1;
  scrollToTop();
  updateUrl();
  changeLoadData(activeKey.value)
}
</script>
<style scoped>
#homeView :deep(.picture-list-page) {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  background: transparent !important;
}

.title {
  text-align: center;
  margin-top: 16px;
  margin-bottom: 24px;
}

.title-text {
  display: inline-flex;
  gap: 4px;
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 600;
  color: var(--text-primary);
}

.title-char {
  display: inline-block;
  animation: charAppear 0.6s ease-out forwards;
  opacity: 0;
}

@keyframes charAppear {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.filter-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: 8px;
  margin-bottom: 4px;
  position: relative;
  z-index: 100;
}

.filter-bar :deep(.ant-select-dropdown) {
  position: fixed !important;
  z-index: 10000 !important;
}

.filter-bar {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
  margin-bottom: 10px;
  flex-wrap: wrap;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.filter-item {
  flex-shrink: 0;
}

.filter-item.search-box {
  width: 180px;
  min-width: 140px;
}

.filter-item.category-dropdown,
.filter-item.tags-dropdown {
  min-width: 100px;
}

.search-box :deep(.app-input__wrapper) {
  border-radius: 20px;
  padding: 2px 8px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all var(--transition-base);
  height: 32px;
}

.filter-item.category-dropdown,
.filter-item.tags-dropdown {
  min-width: 120px;
}

.filter-item.category-dropdown :deep(.ant-select-selector),
.filter-item.tags-dropdown :deep(.ant-select-selector) {
  display: flex !important;
  align-items: center !important;
}

.filter-item.category-dropdown :deep(.ant-select-selection-item),
.filter-item.tags-dropdown :deep(.ant-select-selection-item) {
  display: flex !important;
  align-items: center !important;
}

.filter-bar :deep(.ant-select) {
  font-size: 13px;
}

.filter-bar :deep(.ant-select-selector) {
  background: rgba(255, 255, 255, 0.1) !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  border-radius: 20px !important;
  color: var(--text-primary);
  min-height: 34px !important;
  padding: 2px 28px 2px 12px !important;
}

.filter-bar :deep(.ant-select-selection-item) {
  color: var(--text-primary);
  line-height: normal !important;
}

.filter-bar :deep(.ant-select-selection-placeholder) {
  color: var(--text-secondary);
  line-height: normal !important;
}

.filter-bar :deep(.ant-select:hover .ant-select-selector) {
  border-color: var(--accent-primary) !important;
  background: rgba(255, 255, 255, 0.15) !important;
}

.filter-bar :deep(.ant-select-focused .ant-select-selector) {
  border-color: var(--accent-primary) !important;
  box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.15) !important;
  background: rgba(255, 255, 255, 0.12) !important;
}

.filter-bar :deep(.ant-select-arrow) {
  color: var(--text-secondary);
  right: 10px !important;
}

.filter-bar :deep(.ant-select-dropdown) {
  background: rgba(30, 30, 40, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 12px !important;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4) !important;
}

.filter-bar :deep(.ant-select-dropdown .ant-select-item) {
  color: rgba(255, 255, 255, 0.7) !important;
  border-radius: 8px !important;
}

.filter-bar :deep(.ant-select-dropdown .ant-select-item:hover) {
  background: rgba(255, 255, 255, 0.1) !important;
  color: var(--accent-primary) !important;
}

.filter-bar :deep(.ant-select-dropdown .ant-select-item-option-selected) {
  background: rgba(249, 115, 22, 0.2) !important;
  color: var(--accent-primary) !important;
}

.search-box :deep(.app-input__wrapper) {
  border-radius: 20px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all var(--transition-base);
}

.search-box :deep(.app-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
}

.search-box :deep(.app-input__wrapper--focused) {
  border-color: var(--accent-primary);
  background: rgba(255, 255, 255, 0.1);
}

.search-box :deep(.app-input__prefix) {
  padding-left: 12px;
  color: var(--accent-primary);
}

.search-box :deep(.app-input__field) {
  font-size: 14px;
  color: var(--text-primary);
}

.search-box :deep(.app-input__field::placeholder) {
  color: var(--text-secondary);
  font-size: 13px;
}

.search-box :deep(.app-input__suffix) {
  padding-right: 4px;
}

.search-box :deep(.app-button) {
  border-radius: 18px;
  padding: 2px 14px;
  height: 28px;
  font-size: 12px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.9);
}

.search-box :deep(.app-button:hover) {
  background: rgba(255, 255, 255, 0.2);
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 8px 0;
}

[data-theme="dark"] .title {
}

[data-theme="dark"] .title-text {
}

[data-theme="light"] .title-text {
  color: #1a1a1a;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

[data-theme="dark"] .filter-bar {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

[data-theme="dark"] .search-box :deep(.app-input__wrapper) {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

[data-theme="dark"] .search-box :deep(.app-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

[data-theme="dark"] .search-box :deep(.app-input__wrapper--focused) {
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.2);
}
</style>