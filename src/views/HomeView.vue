<template>
  <div id="homeView">
    <div class="title">
      <h1>海量壁纸,免费下载</h1>
    </div>
    <div style="max-width: 720px; margin: 0 auto;">
      <a-input-search v-model:value="category" placeholder="美女、插画、二次元..." enter-button="搜索" size="large"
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
    <!-- 组件写法-加载图片列表 -->
    <PictureListPage :data="data" :loading="loading" />
    <a-pagination v-model:current="searchParams.current" :total="total" v-model:pageSize="searchParams.pageSize"
      :showSizeChanger="false" @change="pageChange" style="text-align: right;" />
  </div>
</template>
<script setup>
import request from '@/common/request';
import PictureListPage from '@/components/PictureListPage.vue';
import {
  DeleteOutlined
} from '@ant-design/icons-vue';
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
  "sortField": "createTime",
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
</style>