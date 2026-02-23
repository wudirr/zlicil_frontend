<template>
    <div id="managerSpace" style="max-width: 1440px; margin: 0 auto;">
        <div>
            <a-flex justify="space-between">
                <h2>空间管理</h2>
                <a-space>
                    <a-button type="primary" href="/addSpace" target="_blank">+ 创建空间</a-button>
                    <a-button type="primary" ghost href="/analyze?queryAll=1" target="_blank">分析全部空间</a-button>
                    <a-button type="primary" ghost href="/analyze?queryPublic=1" target="_blank">分析公共空间</a-button>
                </a-space>
            </a-flex>
        </div>
        <div class="search_form" style="margin-top: 20px;">
            <a-space>
                <a-input v-model:value="searchParams.id" placeholder="请输入id" style="max-width: 240px"
                    @press-enter="doSearch" allow-clear />
                <span></span>
                <a-input v-model:value="searchParams.userId" placeholder="请输入用户id" style="max-width: 240px"
                    @press-enter="doSearch" allow-clear />
                <span></span>
                <a-input v-model:value="searchParams.userAccount" placeholder="请输入账户" style="max-width: 240px"
                    @press-enter="doSearch" allow-clear />
                <span></span>
                <a-select v-model:value="searchParams.level" :options="SPACE_LEVEL_OPTIONS" placeholder="请输入空间等级"
                    style="min-width: 180px" allow-clear />
                <a-button type="primary" @click="doSearch">搜索</a-button>
            </a-space>
        </div>
        <div style="margin-bottom: 16px;"></div>
        <a-table :columns="columns" :data-source="data" :pagination @change="doChange">
            <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'name'">
                    <a-tooltip placement="leftTop">
                        <template #title>{{ record.name }}</template>
                        {{ record.name }}
                    </a-tooltip>
                </template>
                <template v-else-if="column.key === 'introduction'">
                    <div>空间容量: {{ record.totalCount }} / {{ record.maxTotal }}</div>
                    <div>空间占用: {{ formatSize(record.totalSize) }} / {{ formatSize(record.maxSize) }}</div>
                </template>
                <template v-else-if="column.key === 'id'">
                    <a-tooltip>
                        <template #title>{{ record.id }}</template>
                        {{ record.id }}
                    </a-tooltip>
                </template>
                <template v-else-if="column.key === 'userId'">
                    <a-tooltip>
                        <template #title>{{ record.userId }}</template>
                        {{ record.userId }}
                    </a-tooltip>
                </template>
                <template v-else-if="column.key === 'level'">
                    <a-space>
                        <a-tag color="green" v-if="record.level === SPACE_LEVEL_ENUM.COMMON">
                            {{ SPACE_LEVEL_MAP[record.level] || '普通' }}
                        </a-tag>
                        <a-tag color="orange" v-if="record.level === SPACE_LEVEL_ENUM.PROCESSIONAL">
                            {{ SPACE_LEVEL_MAP[record.level] || '普通' }}
                        </a-tag>
                        <a-tag color="cyan" v-if="record.level === SPACE_LEVEL_ENUM.FLAGSHIP">
                            {{ SPACE_LEVEL_MAP[record.level] || '普通' }}
                        </a-tag>
                    </a-space>
                </template>
                <template v-else-if="column.key === 'createTime'">
                    <a-tooltip>
                        <template #title>{{ record.createTime }}</template>
                        {{ record.createTime }}
                    </a-tooltip>
                </template>
                <template v-else-if="column.key === 'action'">
                    <a-space>
                        <a-button type="link" :href='`/analyze?spaceId=${record.id}`' target="_blank">
                            分析空间
                        </a-button>
                        <a-button type="primary" primary ghost @click="doUpdate(record.id)">
                            扩展
                        </a-button>
                        <a-button type="primary" danger ghost @click="doDelete(record.id)">
                            删除
                        </a-button>
                    </a-space>
                </template>
            </template>
        </a-table>
    </div>

</template>
<script setup>
import request from '@/common/request';
import { message, Modal } from 'ant-design-vue';
import { computed, onMounted, reactive, ref, createVNode } from 'vue';
import { formatSize } from '@/common/formatUtil';
import { SPACE_LEVEL_ENUM, SPACE_LEVEL_MAP, SPACE_LEVEL_OPTIONS } from '@/common/spaceLevel';
import { ExclamationCircleOutlined } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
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
        title: '使用情况',
        dataIndex: 'introduction',
        key: 'introduction',
    },
    {
        title: '等级',
        key: 'level',
        dataIndex: 'level',
        width: 100,
    },
    {
        title: '创建时间',
        key: 'createTime',
        dataIndex: 'createTime',
        width: 110,
    },
    {
        title: 'Action',
        key: 'action',
        width: 200
    },
];
const data = ref([

]);
const searchParams = ref({
    "current": 1,
    "id": '',
    "name": "",
    "pageSize": 8,
    "sortField": "createTime",
    "sortOrder": "descend",
    "userId": '',
    "userAccount": '',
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
const router = useRouter();
onMounted(async () => {
    loadData();
})
const loadData = async () => {
    const res = await request.post('/api/space/get/list', searchParams.value)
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
const deleteId = ref('');
const doDelete = (id) => {
    deleteId.value = id;
    Modal.confirm({
        title: '警告',
        icon: createVNode(ExclamationCircleOutlined),
        content: '您确认要删除这个空间',
        okText: '确认',
        cancelText: '取消',
        centered: true,
        onOk: deleteSpace,
    });
}
const doUpdate = (id) => {
    router.push(`/addSpace?spaceId=${id}`)
}
const deleteSpace = async () => {
    if (data.value.length === 1) {
        const res = await request.post('/api/space/delete', { id: deleteId.value })
        if (res.code === 200) {
            message.success('删除成功');
            const current = searchParams.value.current;
            searchParams.value.current = current - 1;
            loadData();
        } else {
            message.error('删除失败')
        }
    } else {
        const res = await request.post('/api/space/delete', { id: deleteId.value })
        if (res.code === 200) {
            message.success('删除成功');
            loadData();
        } else {
            message.error('删除失败')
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