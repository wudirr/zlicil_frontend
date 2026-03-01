<template>
  <div id="homeView">
    <div class="title">
      <h1>海量壁纸,免费下载</h1>
    </div>
    <div class="search-wrapper">
      <div class="home-search">
        <AppInput 
          v-model="category" 
          placeholder="美女、插画、二次元..."
          size="large"
          @keydownEnter="onSearch"
        >
          <template #prefix>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
    </div>
    <div class="section-header">
      <h2 class="section-title">热门分类</h2>
    </div>
    <a-tabs v-model:activeKey="activeKey" @change="onChange" class="home-tabs">
      <a-tab-pane :key="category" :tab="category" v-for="category in categoryList"></a-tab-pane>
    </a-tabs>
    <div class="tags-section">
      <span class="tags-label">标签:</span>
      <div class="tags-wrapper">
        <AppTag 
          v-for="(tag, index) in tagList" 
          :key="tag"
          :checked="selectTags[index]"
          checkable
          @update:checked="(checked) => handleTagChange(index, checked)"
        >
          {{ tag }}
        </AppTag>
      </div>
    </div>
    <!-- 组件写法-加载图片列表 -->
    <PictureListPage :data="data" :loading="loading" :show-title="false" />
    <AppPagination 
      :current="searchParams.current" 
      :pageSize="searchParams.pageSize" 
      :total="total"
      @change="pageChange" 
    />
  </div>
</template>

<script setup>
import request from '@/common/request';
import PictureListPage from '@/components/PictureListPage.vue';
import AppInput from '@/components/ui/AppInput.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppTag from '@/components/ui/AppTag.vue';
import AppPagination from '@/components/ui/AppPagination.vue';
import { message } from 'ant-design-vue';
import { onMounted, ref, computed, h, reactive } from 'vue';
import { useRouter } from 'vue-router';
const activeKey = ref('默认');
const selectTags = ref([]);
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
const router = useRouter();
const category = ref('');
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
  loadData();
})
const onSearch = () => {
  searchParams.current = 1;
  searchParams.category = category.value;
  activeKey.value = category.value;
  loadData();
}
const onChange = (activeKey) => {
  if (activeKey === '默认') {
    activeKey = '';
  }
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
</script>
<style scoped>
#homeView :deep(.ant-btn-primary) {
  background: #a2ebea;
}

.title {
  text-align: center;
  margin-bottom: 32px;
  text-shadow: 1px 1px 2px rgb(204, 198, 198), 0 0 25px rgb(225, 225, 245), 0 0 5px rgb(167, 167, 247);
}

.search-wrapper {
  max-width: 720px;
  margin: 0 auto 48px;
}

.home-search {
  position: relative;
}

.home-search :deep(.app-input__wrapper) {
  border-radius: 50px;
  padding: 6px 6px 6px 0;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all var(--transition-base);
}

.home-search :deep(.app-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.25);
}

.home-search :deep(.app-input__wrapper--focused) {
  border-color: var(--accent-primary);
  background: rgba(255, 255, 255, 0.12);
}

.home-search :deep(.app-input__prefix) {
  padding-left: 20px;
  color: var(--accent-primary);
}

.home-search :deep(.app-input__field) {
  font-size: 16px;
  color: var(--text-primary);
}

.home-search :deep(.app-input__field::placeholder) {
  color: var(--text-secondary);
}

.home-search :deep(.app-input__suffix) {
  padding-right: 4px;
}

.home-search :deep(.app-button) {
  border-radius: 40px;
  padding: 10px 24px;
  height: auto;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.9);
}

.home-search :deep(.app-button:hover) {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.section-title {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.tags-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
  margin-bottom: 24px;
}

.tags-label {
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.6);
}

.tags-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.home-tabs :deep(.ant-tabs-nav) {
  margin-bottom: 16px;
}

.home-tabs :deep(.ant-tabs-nav::before) {
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.home-tabs :deep(.ant-tabs-tab) {
  padding: 8px 16px;
  font-family: var(--font-body);
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  transition: all var(--transition-base);
}

.home-tabs :deep(.ant-tabs-tab:hover) {
  color: var(--accent-primary);
}

.home-tabs :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: var(--accent-primary);
}

.home-tabs :deep(.ant-tabs-tab-active .ant-tabs-tab-btn) {
  color: var(--accent-primary);
  font-weight: 600;
}

.home-tabs :deep(.ant-tabs-ink-bar) {
  background: var(--accent-primary);
}

.home-tabs :deep(.ant-tabs-nav::before) {
  border-bottom-color: var(--border-color);
}

[data-theme="dark"] .title {
  text-shadow: 0 0 20px rgba(249, 115, 22, 0.3);
}

[data-theme="dark"] .home-search :deep(.app-input__wrapper) {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

[data-theme="dark"] .home-search :deep(.app-input__wrapper:hover) {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
}

[data-theme="dark"] .home-search :deep(.app-input__wrapper--focused) {
  box-shadow: 0 6px 24px rgba(255, 107, 107, 0.25);
}
</style>