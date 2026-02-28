<template>
    <div id="managerSpace" style="max-width: 1440px; margin: 0 auto;">
        <div>
            <a-flex justify="space-between">
                <h2>空间管理</h2>
                <a-space>
                    <AppButton type="primary" :href="'/addSpace'" target="_blank">+ 创建空间</AppButton>
                    <AppButton type="primary" ghost :href="'/analyze?queryAll=1'" target="_blank">分析全部空间</AppButton>
                    <AppButton type="primary" ghost :href="'/analyze?queryPublic=1'" target="_blank">分析公共空间</AppButton>
                </a-space>
            </a-flex>
        </div>
        <div class="search_form" style="margin-top: 20px;">
            <a-space>
                <AppInput v-model="searchParams.id" placeholder="请输入id" style="max-width: 240px"
                    @keydownEnter="doSearch" />
                <AppInput v-model="searchParams.userId" placeholder="请输入用户id" style="max-width: 240px"
                    @keydownEnter="doSearch" />
                <AppInput v-model="searchParams.userAccount" placeholder="请输入账户" style="max-width: 240px"
                    @keydownEnter="doSearch" />
                <AppSelect v-model="searchParams.level" :options="SPACE_LEVEL_OPTIONS" placeholder="请选择空间等级"
                    style="min-width: 180px" clearable />
                <AppButton type="primary" @click="doSearch">搜索</AppButton>
            </a-space>
        </div>
        <div style="margin-bottom: 16px;"></div>
        <AppTable :columns="columns" :data="data" :pagination="pagination" @change="doChange">
            <template #id="{ record }">
                <a-tooltip>
                    <template #title>{{ record.id }}</template>
                    {{ record.id }}
                </a-tooltip>
            </template>
            
            <template #userId="{ record }">
                <a-tooltip>
                    <template #title>{{ record.userId }}</template>
                    {{ record.userId }}
                </a-tooltip>
            </template>
            
            <template #name="{ record }">
                <a-tooltip placement="leftTop">
                    <template #title>{{ record.name }}</template>
                    {{ record.name }}
                </a-tooltip>
            </template>
            
            <template #introduction="{ record }">
                <div>空间容量: {{ record.totalCount }} / {{ record.maxTotal }}</div>
                <div>空间占用: {{ formatSize(record.totalSize) }} / {{ formatSize(record.maxSize) }}</div>
            </template>
            
            <template #level="{ record }">
                <AppTag v-if="record.level === SPACE_LEVEL_ENUM.COMMON" type="green">
                    <svg class="tag-icon" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l.07.218a.879.879 0 00.403.403l.218.07c.921.3.921 1.603 0 1.902l-.218.07a.879.879 0 00-.403.403l-.07.218c-.3.921-1.603.921-1.902 0l-.07-.218a.879.879 0 00-.403-.403l-.218-.07c-.921-.3-.921-1.603 0-1.902l.218-.07a.879.879 0 00.403-.403l.07-.218z"/>
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clip-rule="evenodd"/>
                    </svg>
                    普通
                </AppTag>
                <AppTag v-if="record.level === SPACE_LEVEL_ENUM.PROCESSIONAL" type="orange">
                    <svg class="tag-icon" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm2.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6.207.293a1 1 0 00-1.414 0l-6 6a1 1 0 101.414 1.414l6-6a1 1 0 000-1.414zM12.5 10a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" clip-rule="evenodd"/>
                    </svg>
                    专业
                </AppTag>
                <AppTag v-if="record.level === SPACE_LEVEL_ENUM.FLAGSHIP" type="gold">
                    <svg class="tag-icon" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l.07.218a.879.879 0 00.403.403l.218.07c.921.3.921 1.603 0 1.902l-.218.07a.879.879 0 00-.403.403l-.07.218c-.3.921-1.603.921-1.902 0l-.07-.218a.879.879 0 00-.403-.403l-.218-.07c-.921-.3-.921-1.603 0-1.902l.218-.07a.879.879 0 00.403-.403l.07-.218z"/>
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"/>
                    </svg>
                    旗舰
                </AppTag>
            </template>
            
            <template #spaceType="{ record }">
                <AppTag v-if="record.spaceType === SPACE_TYPE_ENUM.TEAM" type="info">
                    <svg class="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                    团队空间
                </AppTag>
                <AppTag v-else type="default">
                    <svg class="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                    </svg>
                    私人空间
                </AppTag>
            </template>
            
            <template #createTime="{ record }">
                <a-tooltip>
                    <template #title>{{ record.createTime }}</template>
                    {{ record.createTime }}
                </a-tooltip>
            </template>
            
            <template #action="{ record }">
                <a-space>
                    <AppButton 
                        size="small" 
                        type="link" 
                        :href="record.spaceType !== SPACE_TYPE_ENUM.TEAM ? `/analyze?spaceId=${record.id}` : null" 
                        :target="record.spaceType !== SPACE_TYPE_ENUM.TEAM ? '_blank' : null"
                        :disabled="record.spaceType === SPACE_TYPE_ENUM.TEAM"
                    >
                        分析空间
                    </AppButton>
                    <AppButton size="small" type="danger" ghost @click="doUpdate(record.id)">
                        扩展
                    </AppButton>
                    <AppButton size="small" type="danger" ghost @click="showDeleteModal(record.id)">
                        删除
                    </AppButton>
                </a-space>
            </template>
        </AppTable>
    </div>
    <AppModal v-model="deleteModalVisible" title="确认删除" centered :width="400">
        <div class="delete-modal-content">
            <div class="warning-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                </svg>
            </div>
            <p>确定要删除这个空间吗？</p>
            <p class="hint">此操作不可恢复，请谨慎操作</p>
        </div>
        <template #footer>
            <AppButton @click="deleteModalVisible = false">取消</AppButton>
            <AppButton type="danger" @click="deleteSpace">确认删除</AppButton>
        </template>
    </AppModal>
</template>
<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { computed, onMounted, reactive, ref } from 'vue';
import { formatSize } from '@/common/formatUtil';
import { SPACE_LEVEL_ENUM, SPACE_LEVEL_MAP, SPACE_LEVEL_OPTIONS } from '@/common/spaceLevel';
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum';
import { useRouter } from 'vue-router';
import AppButton from './ui/AppButton.vue';
import AppInput from './ui/AppInput.vue';
import AppSelect from './ui/AppSelect.vue';
import AppTable from './ui/AppTable.vue';
import AppTag from './ui/AppTag.vue';
import AppModal from './ui/AppModal.vue';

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
        title: '类型',
        key: 'spaceType',
        dataIndex: 'spaceType',
        width: 110,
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

const deleteModalVisible = ref(false);
const deleteId = ref('');

const showDeleteModal = (id) => {
    deleteId.value = id;
    deleteModalVisible.value = true;
};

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
    deleteModalVisible.value = false;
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

<style scoped>
.delete-modal-content {
    text-align: center;
    padding: 20px 0;
}

.delete-modal-content .warning-icon {
    width: 56px;
    height: 56px;
    margin-bottom: 16px;
    color: #f59e0b;
}

.delete-modal-content p {
    font-size: 18px;
    color: var(--text-primary);
    margin: 0 0 8px;
}

.delete-modal-content .hint {
    font-size: 14px;
    color: var(--text-secondary);
}
</style>
