<template>
  <div id="homeView">
    <div class="title">
      <h1>海量壁纸,免费下载</h1>
    </div>
    <div style="max-width: 720px; margin: 0 auto;">
      <a-input-search v-model:value="searchParams.category" placeholder="美女、插画、二次元..." enter-button="搜索" size="large"
        @search="onSearch" @press-enter="onSearch" :allow-clear="true">
        <template #clearIcon>
          <DeleteOutlined />
        </template></a-input-search>
    </div>
    <h2>热门分类</h2>
    <a-tabs v-model:activeKey="activeKey" @change="onChange">
      <a-tab-pane :key="category" :tab="category" v-for="category in categoryList"></a-tab-pane>
    </a-tabs>
    <span style="margin-right: 8px">标签:</span>
    <a-space :size="[0, 10]" wrap>
      <a-checkable-tag v-for="(tag, index) in tagList" :key="tag" v-model:checked="selectTags[index]"
        @change="tagChange">
        <div style="font-size: small;">{{ tag }}</div>
      </a-checkable-tag>
    </a-space>
    <div style="margin-bottom: 32px;"></div>
    <a-list :grid="{ gutter: 16, xs: 2, sm: 2, md: 3, lg: 3, xl: 3, xxl: 3, xxxl: 3 }" :data-source="data" :pagination
      :loading="loading">
      <template #renderItem="{ item }">
        <a-list-item>
          <a-card hoverable style="width: 600px" class="responsive-card tag-hover-card">
            <template #cover>
              <div class="image-container">
                <img alt="加载中" :src="item.thumbUrl || item.url" class="responsive-image" />
                <!-- 悬停时显示的标签层 -->
                <div class="tags-overlay">
                  <div class="tags-content">
                    <!-- 标签列表 -->
                    <div class="tag-list" v-if="item.tags && item.tags.length > 0">
                      <div class="tag-row">
                        <span v-for="(tag, index) in item.tags" :key="index" class="tag-item">
                          {{ tag }}
                        </span>
                      </div>
                    </div>
                    <!-- 自定义前往按钮 -->
                    <div class="go-btn-container">
                      <button class="custom-go-btn" @click.stop="goToDetail(item.id)">
                        <span class="btn-text">前往</span>
                        <span class="btn-arrow">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </a-card>
        </a-list-item>
      </template>
    </a-list>
  </div>
</template>
<script setup>
import request from '@/common/request';
import {
  DeleteOutlined
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import { onMounted, ref, computed, h } from 'vue';
import { useRouter } from 'vue-router';
const activeKey = ref('默认');
const selectTags = ref([]);
const data = ref([
  {
    "category": "aa",
    "id": 0,
    "introduction": "",
    "name": "",
    "tags": [],
    "url": ""
  }
]);
const router = useRouter();
const categoryList = ref([]);
const tagList = ref([]);
const total = ref('');
const loading = ref(true);
const searchParams = ref({
  "category": "",
  "current": 1,
  "id": '',
  "pageSize": 12,
  "searchText": "",
  "sortField": "",
  "sortOrder": "",
  "tags": [],
  "userId": ''
})
const pagination = computed(() => {
  return {
    current: searchParams.value.current,
    total: total.value,
    pageSize: searchParams.value.pageSize,
    onChange: (page, pageSize) => {
      searchParams.value.current = page;
      searchParams.value.pageSize = pageSize;
      loadData();
    },
    'show-size-changer': false,
    position: "bottom"
  }
})
const loadData = async () => {
  const res = await request.post('/api/picture/get/list/vo', searchParams.value)
  if (res?.code === 200) {
    data.value = res.data.records;
    total.value = res.data.total;
    loading.value = false;
    console.log(data.value);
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
  searchParams.value.current = 1;
  loadData();
}
const onChange = (activeKey) => {
  if (activeKey === '默认') {
    activeKey = '';
  }
  changeLoadData(activeKey);
}
const changeLoadData = async (category) => {
  const res = await request.post('/api/picture/get/list/vo', {
    ...searchParams.value,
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
  searchParams.value.tags = [];
  selectTags.value.forEach((flag, index) => {
    if (flag) {
      searchParams.value.tags.push(tagList.value[index]);
    }
  })
  changeLoadData(activeKey.value);
}
const goToDetail = (id) => {
  router.push(`/picture/${id}`)
}
</script>
<style scoped>
#homeView :deep(.ant-btn-primary){
  background: #a2ebea;
}
.title {
  text-align: center;
  margin-bottom: 32px;
  text-shadow: 1px 1px 2px rgb(204, 198, 198), 0 0 25px rgb(225, 225, 245), 0 0 5px rgb(167, 167, 247);
}

/* 卡片样式 */
.responsive-card {
  width: 100%;
  max-width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

/* 图片容器保持宽高比 */
.image-container {
  position: relative;
  width: 100%;
  padding-bottom: 75%;
  /* 4:3比例，可根据需要调整 */
  overflow: hidden;
}

.responsive-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

/* 为卡片容器添加悬停动画效果 */
#homeView .ant-card {
  width: 100%;
  height: 100%;
  transform: translateY(5px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border-radius: 8px;
  overflow: hidden;
}

/* 鼠标悬停时的状态 */
#homeView .ant-card:hover {
  transform: translateY(0);
  box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15);
}

/* 悬停时图片可以略微放大 */
#homeView .ant-card:hover .responsive-image {
  transform: scale(1.03);
}

/* 确保列表网格自适应 */
#homeView .ant-list-grid .ant-col {
  display: flex;
}

/* ====== 标签悬停效果 ====== */
.tag-hover-card .image-container {
  position: relative;
  overflow: hidden;
}

/* 标签遮罩层 - 默认隐藏 */
.tags-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.75);
  opacity: 0;
  transition: opacity 0.3s ease;
  display: flex;
  align-items: center;
  /* 垂直居中 */
  justify-content: center;
  /* 水平居中 */
  padding: 20px;
  box-sizing: border-box;
  backdrop-filter: blur(3px);
}

/* 悬停时显示标签层 */
.tag-hover-card:hover .tags-overlay {
  opacity: 1;
}

/* 标签内容容器 - 居中显示 */
.tags-content {
  width: 100%;
  max-width: 90%;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  /* 标签和按钮之间的间距 */
}

/* 标签列表容器 */
.tag-list {
  width: 100%;
  display: flex;
  justify-content: center;
}

/* 标签行 */
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  max-width: 100%;
}

/* 单个标签样式 */
.tag-item {
  background-color: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.25);
  color: white;
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 20px;
  backdrop-filter: blur(4px);
  transition: all 0.2s ease;
  font-weight: 400;
  white-space: nowrap;
  cursor: default;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.tag-item:hover {
  background-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 更多标签指示器 */
.more-tags {
  background-color: rgba(24, 144, 255, 0.7) !important;
  border-color: rgba(24, 144, 255, 0.5) !important;
}

/* 自定义前往按钮容器 */
.go-btn-container {
  width: 100%;
  display: flex;
  justify-content: center;
}

/* 自定义前往按钮样式 - 磨砂毛玻璃效果 */
.custom-go-btn {
  background: rgba(255, 255, 255, 0.15);
  /* 半透明白色背景 */
  backdrop-filter: blur(10px) saturate(180%);
  /* 毛玻璃效果 */
  -webkit-backdrop-filter: blur(10px) saturate(180%);
  /* Safari兼容 */
  border: 1px solid rgba(255, 255, 255, 0.3);
  /* 半透明边框 */
  border-radius: 30px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  padding: 12px 32px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 140px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.15),
    /* 外层阴影 */
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  /* 内层高光 */
  position: relative;
  overflow: hidden;
}

/* 按钮发光效果 */
.custom-go-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg,
      transparent,
      rgba(255, 255, 255, 0.1),
      transparent);
  transition: left 0.6s ease;
}

/* 按钮悬停效果 */
.custom-go-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  /* 悬停时更亮 */
  backdrop-filter: blur(12px) saturate(200%);
  -webkit-backdrop-filter: blur(12px) saturate(200%);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-2px);
  box-shadow:
    0 8px 30px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.custom-go-btn:hover::before {
  left: 100%;
}

/* 按钮点击效果 */
.custom-go-btn:active {
  transform: translateY(0);
  background: rgba(255, 255, 255, 0.2);
  transition: transform 0.1s ease;
}

/* 按钮文字 */
.btn-text {
  letter-spacing: 1px;
  position: relative;
  z-index: 1;
}

/* 按钮箭头 */
.btn-arrow {
  font-size: 18px;
  transition: transform 0.3s ease;
  font-weight: bold;
  position: relative;
  z-index: 1;
}

.custom-go-btn:hover .btn-arrow {
  transform: translateX(5px);
}

/* 响应式调整 */
@media (max-width: 768px) {
  .custom-go-btn {
    padding: 10px 24px;
    font-size: 14px;
    min-width: 120px;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }
}

@media (max-width: 480px) {
  .custom-go-btn {
    padding: 8px 20px;
    font-size: 13px;
    min-width: 100px;
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
}
</style>