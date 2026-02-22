<template>
    <div id="spacePage">
        <a-flex justify="space-between">
            <div>
                <a-space>
                    <h2 v-if="space.spaceType === SPACE_TYPE_ENUM.PRIVATE">{{ space.name }}(私人空间)</h2>
                    <h2 v-else-if="space.spaceType === SPACE_TYPE_ENUM.TEAM">{{ space.name }}(团队空间)</h2>
                    <a-tag color="green" v-if="space.level === SPACE_LEVEL_ENUM.COMMON">
                        {{ SPACE_LEVEL_MAP[space.level] || '普通' }}
                    </a-tag>
                    <a-tag color="orange" v-if="space.level === SPACE_LEVEL_ENUM.PROCESSIONAL">
                        {{ SPACE_LEVEL_MAP[space.level] || '普通' }}
                    </a-tag>
                    <a-tag color="cyan" v-if="space.level === SPACE_LEVEL_ENUM.FLAGSHIP">
                        {{ SPACE_LEVEL_MAP[space.level] || '普通' }}
                    </a-tag>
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
                    <a-button type="primary" :href='`/uploadPicture?spaceId=${props.id}`' v-if="canUpload">+
                        上传图片</a-button>
                    <a-button type="primary" ghost :href='`/manager/spaceUser?id=${props.id}`' target="_blank"
                        v-if="space.spaceType === SPACE_TYPE_ENUM.TEAM && canManage">
                        成员管理
                        <template #icon>
                            <TeamOutlined />
                        </template>
                    </a-button>
                    <a-button type="primary" ghost @click="batchEdit" v-if="canEdit">批量修改
                        <template #icon>
                            <EditOutlined />
                        </template>
                    </a-button>
                    <a-button type="primary" ghost :href='`/analyze?spaceId=${props.id}`' target="_blank"
                        v-if="canManage">
                        分析空间
                        <template #icon>
                            <BarChartOutlined />
                        </template>
                    </a-button>
                </a-space>
            </div>
        </a-flex>
        <SearchComponents :searchParams="searchParams" :doSearch="doSearch" :doReset="doReset" />
        <!-- 按颜色搜索 -->
        <a-form-item label="按颜色搜索" style="margin-top: 16px">
            <color-picker format="hex" @pureColorChange="onColorChange" />
        </a-form-item>
        <div style="margin-top: 16px;"></div>
        <PictureListPage :data="data" :loading="loading" :isPrivate="true" :loadData="loadData" :spaceId="props.id"
            :canEdit="canEdit" :canDelete="canDelete" :canManager="canManage" :canUpload="canUpload"
            :canViewer="canViewer" />
        <a-pagination v-model:current="searchParams.current" :total="total" v-model:pageSize="searchParams.pageSize"
            :showSizeChanger="false" @change="pageChange" style="text-align: right;" />
        <BatchEditModal :onSubmit="onSubmit" ref="batchEditRef" :formData="formData" />
    </div>
</template>

<script setup>
import { formatSize } from '@/common/formatUtil';
import request from '@/common/request';
import { SPACE_LEVEL_ENUM, SPACE_LEVEL_MAP } from '@/common/spaceLevel';
import { SPACE_PERMISSION_ENUM } from '@/common/SpacePermission';
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum';
import {
    BarChartOutlined,
    EditOutlined,
    TeamOutlined,
} from '@ant-design/icons-vue';
import { message } from 'ant-design-vue';
import { computed, ref, watch, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ColorPicker } from 'vue3-colorpicker';
import BatchEditModal from './BatchEditModal.vue';
import PictureListPage from './PictureListPage.vue';
import SearchComponents from './SearchComponents.vue';
const props = defineProps({
    id: {
        type: String,
        required: true,
        default: ''
    }
})
const permissionList = ref([]);
function checkPermission(permission) {
    return computed(() => {
        return (permissionList.value ?? []).includes(permission)
    })
}
const canEdit = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canViewer = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_VIEW);
const canDelete = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_DELETE);
const canUpload = checkPermission(SPACE_PERMISSION_ENUM.PICTURE_UPLOAD);
const canManage = checkPermission(SPACE_PERMISSION_ENUM.SPACE_USER_MANAGE);
const space = ref({});
const router = useRouter();
const route = useRoute();
const total = ref('');
const loading = ref(true);
const batchEditRef = ref();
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
const formData = ref({});
watch(() => props.id, () => {
    searchParams.value = {
        current: 1,
        pageSize: 12,
        "sortField": "createTime",
        "sortOrder": "descend",
        "spaceId": props.id,
    }
})
const onSubmit = async (newFormData) => {
    //执行批量更新操作
    const pictureIdList = data.value.map((item) => {
        return item.id;
    })
    const res = await request.post('/api/picture/update/batch', {
        ...newFormData,
        pictureIds: pictureIdList,
        spaceId: props.id
    })
    try {
        if (res?.code === 200) {
            message.success('批量更新成功');
            loadData();
        } else {
            message.error(`批量更新失败${res?.message}`)
        }
    } finally {
        if (batchEditRef.value) {
            batchEditRef.value.closeModal();
        }
        formData.value = {}
    }

}
const onColorChange = async (color) => {
    const res = await request.post('/api/picture/get/color', { color, spaceId: props.id })
    if (res?.code === 200) {
        data.value = res.data;
        searchParams.value.current = 1;
        total.value = 12;
        router.push({
            path: route.path,
            query: {
                page: 1
            },
        })
    } else {
        message.error(`查询失败${res?.message}`)
    }
}
const searchParams = ref({
    "current": 1,
    "pageSize": 12,
    "sortField": "createTime",
    "sortOrder": "descend",
    "spaceId": props.id,
})
const pageChange = (page, pageSize) => {
    searchParams.value.current = page;
    searchParams.value.pageSize = pageSize;
    router.push({
        path: route.path,
        query: {
            ...route.query,
            page: page
        },
    })
    loadData();
}
const doSearch = (params) => {
    searchParams.value = {
        ...searchParams.value,
        ...params,
        page: 1
    }
    loadData();
}
const doReset = () => {
    searchParams.value = {
        current: 1,
        pageSize: 12,
        "sortField": "createTime",
        "sortOrder": "descend",
        "spaceId": props.id,
    }
    router.push({
        path: route.path,
        query: {
            page: 1
        },
    })
    loadData();
}
const loadData = async () => {
    const res = await request.post('/api/picture/get/list/vo', searchParams.value)
    if (res?.code === 200) {
        data.value = res.data.records;
        total.value = res.data.total;
        loading.value = false;
        //重新获取空间信息
        const spaceRes = await request.get('/api/space/get/id', { id: props.id });
        if (spaceRes?.code === 200) {
            space.value = spaceRes.data;
        } else {
            message.error('查询空间失败')
        }
    } else {
        message.error(`查询失败:${res?.message}`);
    }
}
const getPicture = async () => {
    const res = await request.post('/api/picture/get/list/vo', searchParams.value)
    if (res?.code === 200) {
        data.value = res.data.records;
        total.value = res.data.total;
        loading.value = false;
    } else {
        message.error(`查询失败:${res?.message}`);
    }
}
const batchEdit = () => {
    if (batchEditRef.value) {
        batchEditRef.value.openModal();
    }
}
watchEffect(async () => {
    if (route.query.page) {
        searchParams.value.current = route.query.page;
    }
    const res = await request.get('/api/space/get/id', { id: props.id });
    if (res?.code === 200) {
        space.value = res.data;
        permissionList.value = res.data.permissions;
    } else {
        message.error('查询空间失败')
    }
    //获取图片信息
    getPicture();
})
</script>

<style scoped></style>