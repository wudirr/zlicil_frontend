<template>
    <div id="spacePage">
        <a-flex justify="space-between">
            <div>
                <a-space>
                    <h2>{{ space.name }}(私人空间)</h2>
                    <a-tooltip>
                        <template #title>容量:{{ space.totalCount + '/' + space.maxTotal }}
                            占用:{{ formatSize(space.totalSize) + '/' + formatSize(space.maxSize) }}</template>
                        <a-progress type="circle" :percent="(space.totalSize * 100.0 / space.maxSize).toFixed(1)"
                            :size="40" />
                    </a-tooltip>
                </a-space>
            </div>
            <div>
                <a-space>
                    <a-button type="primary" ghost>修改名称</a-button>
                    <a-button type="primary" ghost :href="`/uploadPicture?spaceId=${props.id}`"">+ 上传图片</a-button>
                </a-space>
            </div>
        </a-flex>
        <SearchComponents :searchParams="searchParams" :doSearch="doSearch" />
                    <div style="margin-top: 16px;"></div>
                    <PictureListPage :data="data" :loading="loading" :isPrivate="true" :loadData="loadData" />
                    <a-pagination v-model:current="searchParams.current" :total="total"
                        v-model:pageSize="searchParams.pageSize" :showSizeChanger="false" @change="pageChange"
                        style="text-align: right;" />
            </div>
</template>

<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { onMounted, ref, reactive } from 'vue';
import PictureListPage from './PictureListPage.vue';
import { formatSize } from '@/common/formatUtil';
import SearchComponents from './SearchComponents.vue';
const props = defineProps({
    id: {
        type: String,
        required: true,
        default: ''
    }
})
const total = ref('');
const loading = ref(true);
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
const searchParams = reactive({
    "current": 1,
    "pageSize": 12,
    "sortField": "createTime",
    "sortOrder": "descend",
    "spaceId": props.id,
})
const pageChange = (page, pageSize) => {
    searchParams.current = page;
    searchParams.pageSize = pageSize;
    loadData();
}
const doSearch = (params) => {
    searchParams.value = {
        ...searchParams.value,
        ...params,
        current: 1
    }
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
const space = ref('');
onMounted(async () => {
    const res = await request.get('/api/space/get/id', { id: props.id });
    if (res?.code === 200) {
        space.value = res.data;
    } else {
        message.error('查询空间失败')
    }
    //获取图片信息
    loadData();
})
</script>

<style scoped></style>