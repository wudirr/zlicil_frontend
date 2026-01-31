<template>
    <div id="managerUser" style="max-width: 1440px; margin: 0 auto;">
        <a-space>
            <a-input v-model:value="searchParams.id" placeholder="请输入id" style="max-width: 240px" @press-enter="doSearch"/>
            <span></span>
            <a-input v-model:value="searchParams.userId" placeholder="请输入用户id" style="max-width: 240px" @press-enter="doSearch"/>
            <span></span>
            <a-input v-model:value="searchParams.searchText" placeholder="请输入关键词" style="max-width: 240px" @press-enter="doSearch"/>
            <a-button type="primary" @click="doSearch">搜索</a-button>
        </a-space>
        <div style="margin-bottom: 16px;"></div>
        <a-table :columns="columns" :data-source="data" :pagination @change="doChange">
            <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'name'">
                    {{ record.name }}
                </template>
                <template v-else-if="column.key === 'introduction'">
                    {{ record.introduction ?? '暂无描述' }}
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
                        <a-tag color="green" v-for="tag in record.tags">
                            {{ tag }}
                        </a-tag>
                    </a-space>
                </template>
                <template v-else-if="column.key === 'editTime'">
                    {{ record.editTime }}
                </template>
                <template v-else-if="column.key === 'createTime'">
                    {{ record.createTime }}
                </template>
                <template v-else-if="column.key === 'action'">
                    <a-button type="primary" danger ghost @click="doDelete(record.id)">
                        删除
                    </a-button>
                </template>
            </template>
        </a-table>
    </div>

</template>
<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';

const columns = [
    {
        title: 'id',
        dataIndex: 'id',
        key: 'id',
    },
    {
        title: '名称',
        dataIndex: 'name',
        key: 'name',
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
    },
    {
        title: '编辑时间',
        key: 'editTime',
        dataIndex: 'editTime',
    },
    {
        title: '创建时间',
        key: 'createTime',
        dataIndex: 'createTime',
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
        'show-size-changer': true,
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