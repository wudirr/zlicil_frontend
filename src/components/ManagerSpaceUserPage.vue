<template>
    <div id="managerSpace" style="max-width: 1440px; margin: 0 auto;">
        <div class="search_form" style="margin-top: 20px;">
            <a-space>
                <AppInput v-model="searchParams.userAccount" placeholder="请输入账户" style="max-width: 240px"
                    @keydownEnter="doAdd" allow-clear />
                <AppButton type="primary" @click="doAdd">添加用户</AppButton>
            </a-space>
        </div>
        <div style="margin-bottom: 16px;"></div>
        <AppTable :columns="columns" :data="data">
            <template #user="{ record }">
                <a-avatar :src="record.userVO.userAvatar" size="large" />
                <span style="margin-left: 12px; color: var(--text-secondary);">{{ record.userVO.userAccount ?? '匿名' }}</span>
            </template>
            <template #role="{ record }">
                <a-select 
                    v-if="userId !== record.userVO.id" 
                    v-model:value="record.spaceRole" 
                    :options="SPACE_ROLE_OPTIONS"
                    size="large" 
                    class="custom-select role-select"
                    @change="(value) => onChange(value, record.id)"
                />
                <AppTag v-else-if="record.spaceRole === SPACE_ROLE_ENUM.VIEWER && userId === record.userVO.id" type="green">
                    {{ SPACE_ROLE_MAP[record.spaceRole] || '浏览者' }}
                </AppTag>
                <AppTag v-else-if="record.spaceRole === SPACE_ROLE_ENUM.EDITOR && userId === record.userVO.id" type="cyan">
                    {{ SPACE_ROLE_MAP[record.spaceRole] || '浏览者' }}
                </AppTag>
                <AppTag v-else-if="record.spaceRole === SPACE_ROLE_ENUM.ADMIN && userId === record.userVO.id" type="orange">
                    {{ SPACE_ROLE_MAP[record.spaceRole] || '浏览者' }}
                </AppTag>
            </template>
            <template #joinTime="{ record }">
                <a-tooltip>
                    <template #title>{{ record.createTime }}</template>
                    {{ record.createTime }}
                </a-tooltip>
            </template>
            <template #action="{ record }">
                <AppButton type="danger" size="small" @click="doDelete(record.id, record.userVO.id)">
                    删除
                </AppButton>
            </template>
        </AppTable>
    </div>

</template>
<script setup>
import request from '@/common/request';
import { SPACE_ROLE_ENUM, SPACE_ROLE_MAP, SPACE_ROLE_OPTIONS } from '@/common/SpaceRole';
import { useUserLoginStore } from '@/stores/userLogin';
import { ExclamationCircleOutlined } from '@ant-design/icons-vue';
import { message, Modal } from 'ant-design-vue';
import { computed, createVNode, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppInput from '@/components/ui/AppInput.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppTag from '@/components/ui/AppTag.vue';
import AppTable from '@/components/ui/AppTable.vue';
const columns = [
    {
        title: '用户',
        dataIndex: 'user',
        key: 'user',
        ellipsis: true,
    },
    {
        title: '角色',
        dataIndex: 'role',
        key: 'role',
        ellipsis: true,
    },
    {
        title: '加入时间',
        dataIndex: 'joinTime',
        key: 'joinTime',
        ellipsis: true,
    },
    {
        title: '操作',
        key: 'action',
    },
];
const userId = useUserLoginStore().loginUser.id;
const router = useRouter();
const data = ref([

]);
const onChange = async (role, id) => {
    const res = await request.post('/api/spaceUser/edit', {
        id,
        spaceRole: role
    })
    if (res?.code === 200) {
        message.success('修改成功')
        loadData();
    } else {
        message.error(`修改失败:${res?.message}`)
    }
}
const spaceId = computed(() => { return route.query?.id });
const searchParams = ref({
    "current": 1,
    "pageSize": 50,
    "sortField": "createTime",
    "sortOrder": "ascend",
})
const total = ref();
onMounted(async () => {
    if(!spaceId.value || spaceId.value === ''){
        router.push('NotFound');
        return;
    }
    loadData();
})
const loadData = async () => {
    const res = await request.post('/api/spaceUser/get/list', {
        ...searchParams.value,
        spaceId: spaceId.value
    })
    if (res.code === 200) {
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
const route = useRoute();
const doDelete = (id, uid) => {
    deleteId.value = id;
    if (userId === uid) {
        message.warning('您需要转让管理员权限');
        return;
    }
    Modal.confirm({
        title: '警告',
        icon: createVNode(ExclamationCircleOutlined),
        content: '您确认要删除这个用户',
        okText: '确认',
        cancelText: '取消',
        centered: true,
        onOk: deleteUser,
    });
}
const deleteUser = async () => {
    const res = await request.post('/api/spaceUser/delete', { id: deleteId.value })
    if (res.code === 200) {
        message.success('删除成功');
        loadData();
    } else {
        message.error('删除失败: ' + res?.message)
    }
}
const doAdd = async () => {
    //添加用户
    const res = await request.post('/api/spaceUser/add', {
        userAccount: searchParams.value.userAccount,
        spaceId: spaceId.value
    })
    if (res?.code === 200) {
        message.success('添加成功')
        searchParams.value.userAccount = '';
        loadData();
    } else {
        message.error('添加失败:' + res?.message)
    }
}
</script>

<style scoped>
.role-select :deep(.ant-select-selector) {
    background: var(--bg-tertiary) !important;
    border-color: var(--border-color) !important;
}
.role-select :deep(.ant-select-selection-item) {
    color: var(--text-primary);
    font-weight: 500;
}
</style>
