<template>
    <div id="managerUser" style="max-width: 1920px; margin: 0 auto;">
        <div>
            <a-flex justify="space-between" :wrap="true">
                <h2>图片管理</h2>
                <a-space :wrap="true">
                    <a-button type="primary" href="/uploadPicture" target="_blank">+ 创建图片</a-button>
                    <a-button type="primary" ghost href="/uploadPicture/batch" target="_blank">批量获取图片</a-button>
                </a-space>
            </a-flex>
        </div>
        <div class="search_form" style="margin-top: 20px; margin-bottom: 20px;">
            <a-space :wrap="true">
                <a-input v-model:value="searchParams.id" placeholder="请输入id" style="max-width: 240px"
                    @press-enter="doSearch" />
                <span></span>
                <a-input v-model:value="searchParams.userId" placeholder="请输入用户id" style="max-width: 240px"
                    @press-enter="doSearch" />
                <span></span>
                <a-input v-model:value="searchParams.searchText" placeholder="请输入关键词" style="max-width: 240px"
                    @press-enter="doSearch" />
                <a-select v-model:value="searchParams.reviewStatus" :options="PIC_REVIEW_STATUS_OPTIONS"
                    placeholder="请输入审核状态" style="min-width: 180px" allow-clear />
                <a-button type="primary" @click="doSearch">搜索</a-button>
            </a-space>
        </div>
        <div style="margin-bottom: 16px;" class="table-container">
            <a-table :columns="columns" :data-source="data" :pagination="pagination" @change="doChange"
                :scroll="{ x: 1500 }">
                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'name'">
                        <a-tooltip placement="leftTop">
                            <template #title>{{ record.name }}</template>
                            {{ record.name }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'introduction'">
                        <a-tooltip>
                            <template #title>{{ record.introduction || '暂无描述' }}</template>
                            {{ record.introduction || '暂无描述' }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'id'">
                        <a-tooltip>
                            <template #title>{{ record.id }}</template>
                            {{ record.id }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'userId'">
                        <a-tooltip>
                            <template #title>{{ record.user.id }}</template>
                            {{ record.user.id }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'url'">
                        <a-image :src="record.url" style="width: 64px;">
                        </a-image>
                    </template>
                    <template v-else-if="column.key === 'category'">
                        <a-space>
                            <a-tag color="blue">
                                {{ record.category || '默认' }}
                            </a-tag>
                        </a-space>
                    </template>
                    <template v-else-if="column.key === 'tags'">
                        <a-space :wrap="true">
                            <a-tag color="green" v-for="tag in (record.tags || ['默认'])">
                                {{ tag }}
                            </a-tag>
                        </a-space>
                    </template>
                    <template v-else-if="column.key === 'message'">
                        <div>分辨率: {{ record.picWidth + ' x ' + record.picHeight }}</div>
                        <div>大小: {{ formatSize(record.picSize) }}</div>
                        <div>格式: {{ record.picFormat }}</div>
                    </template>
                    <template v-else-if="column.key === 'reviewMessage'">
                        状态: <a-tag v-if="PIC_REVIEW_STATUS_MAP[record.reviewStatus] === PIC_REVIEW_STATUS_MAP[1]"
                            color="green">{{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}</a-tag>
                        <a-tag v-else-if="PIC_REVIEW_STATUS_MAP[record.reviewStatus] === PIC_REVIEW_STATUS_MAP[0]"
                            color="yellow">{{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}</a-tag>
                        <a-tag v-else-if="PIC_REVIEW_STATUS_MAP[record.reviewStatus] === PIC_REVIEW_STATUS_MAP[2]"
                            color="red">{{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] }}</a-tag>
                        <div style="margin-top: 5px;"></div>
                        <div>描述: {{ record.reviewMessage }}</div>
                        <span>审核人id: {{ record.reviewerId }}</span>
                    </template>
                    <template v-else-if="column.key === 'editTime'">
                        <a-tooltip>
                            <template #title>{{ record.editTime }}</template>
                            {{ record.editTime }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'createTime'">
                        <a-tooltip>
                            <template #title>{{ record.createTime }}</template>
                            {{ record.createTime }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'reviewTime'">
                        <a-tooltip>
                            <template #title>{{ record.reviewTime }}</template>
                            {{ record.reviewTime }}
                        </a-tooltip>
                    </template>
                    <template v-else-if="column.key === 'action'">
                        <a-button type="link" ghost @click="doReview(record.id, PIC_REVIEW_STATUS_ENUM.PASS)"
                            v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.PASS">
                            通过
                        </a-button>
                        <a-button type="link" ghost @click="doReview(record.id, PIC_REVIEW_STATUS_ENUM.REJECT)"
                            v-else-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.REJECT">
                            拒绝
                        </a-button>
                        <a-button type="primary" danger ghost @click="doDelete(record.id)">
                            删除
                        </a-button>
                    </template>
                </template>
            </a-table>
        </div>
    </div>

</template>
<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';
import { formatSize } from '@/common/formatUtil';
import { PIC_REVIEW_STATUS_MAP, PIC_REVIEW_STATUS_ENUM, PIC_REVIEW_STATUS_OPTIONS } from '@/common/reviewStatus';
const columns = [
    {
        title: 'id',
        dataIndex: 'id',
        key: 'id',
        ellipsis: true,
    },
    {
        title: '用户id',
        dataIndex: 'userId',
        key: 'userId',
        ellipsis: true,
    },
    {
        title: '名称',
        dataIndex: 'name',
        key: 'name',
        ellipsis: true,
    },
    {
        title: '简述',
        dataIndex: 'introduction',
        key: 'introduction',
    },
    {
        title: '图片',
        dataIndex: 'url',
        key: 'url',
    },
    {
        title: '分类',
        key: 'category',
        dataIndex: 'category',
    },
    {
        title: '标签',
        key: 'tags',
        dataIndex: 'tags',
        width: 200,
    },
    {
        title: '图片信息',
        key: 'message',
        dataIndex: 'message',
        width: 156,
    },
    {
        title: '审核信息',
        key: 'reviewMessage',
        dataIndex: 'reviewMessage',
        width: 200,
    },
    {
        title: '编辑时间',
        key: 'editTime',
        dataIndex: 'editTime',
        width: 110,
    },
    {
        title: '创建时间',
        key: 'createTime',
        dataIndex: 'createTime',
        width: 110,
    },
    {
        title: '审核时间',
        key: 'reviewTime',
        dataIndex: 'reviewTime',
        width: 110,
    },
    {
        title: 'Action',
        key: 'action',
    },
];
const data = ref([

]);
const searchParams = ref({
    "category": "",
    "current": 1,
    "id": '',
    "pageSize": 8,
    "searchText": "",
    "sortField": "editTime",
    "sortOrder": "descend",
    "tags": [],
    "userId": '',
})
const pagination = computed(() => {
    return {
        current: searchParams.value.current,
        total: total.value,
        pageSize: searchParams.value.pageSize,
        'show-size-changer': false,
        showTotal: (total) => `共${total}条`
    }
})
const total = ref();
onMounted(async () => {
    loadData();
})
const loadData = async () => {
    const res = await request.post('/api/picture/get/list', searchParams.value)
    if (res.code === 200) {
        message.success('查询成功');
        data.value = res.data.records;
        total.value = res.data.total;
        res.data.records.forEach((item) => {
            console.log(item.tags || '空');
        })
    } else {
        message.error('查询失败')
    }
}
const doDelete = async (id) => {
    if (data.value.length === 1) {
        const res = await request.post('/api/picture/delete', { id })
        if (res.code === 200) {
            message.success('删除成功');
            const current = searchParams.value.current;
            searchParams.value.current = current - 1;
            loadData();
        } else {
            message.error('删除失败')
        }
    } else {
        const res = await request.post('/api/picture/delete', { id })
        if (res.code === 200) {
            message.success('删除成功');
            loadData();
        } else {
            message.error('删除失败')
        }
    }
}
const doReview = async (id, reviewStatus, reviewMessage = '') => {
    if (data.value.length === 1) {
        const res = await request.post('/api/picture/review', {
            id: id,
            reviewStatus: reviewStatus,
            reviewMessage: reviewMessage
        })
        if (res?.code === 200) {
            message.success('审核成功');
            const current = searchParams.value.current;
            searchParams.value.current = current - 1;
            loadData();
        } else {
            message.error(`审核失败:${res?.message}`)
        }
    } else {
        const res = await request.post('/api/picture/review', {
            id: id,
            reviewStatus: reviewStatus,
            reviewMessage: reviewMessage
        })
        if (res?.code === 200) {
            message.success('审核成功');
            loadData();
        } else {
            message.error(`审核失败:${res?.message}`)
        }
    }
}
const doChange = (pagination) => {
    searchParams.value.current = pagination.current;
    searchParams.value.pageSize = pagination.pageSize;
    loadData();
}
const doSearch = () => {
    searchParams.value.current = 1;
    loadData();
}
</script>

<style scoped></style>