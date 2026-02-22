<template>
    <a-list :grid="{ gutter: 16, xs: 2, sm: 2, md: 3, lg: 3, xl: 3, xxl: 4, xxxl: 3 }" :data-source="pictureList"
        :loading="loading">
        <template #renderItem="{ item }">
            <a-list-item>
                <a-card hoverable style="width: 600px" class="responsive-card tag-hover-card">
                    <template #cover>
                        <div class="image-container">
                            <img alt="加载中" :src="item.thumbUrl || item.url" class="responsive-image"
                                v-if="!props.isPrivate" />
                            <img alt="加载中" :src="item.url" class="responsive-image" v-else />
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
                                        <button class="custom-go-btn" @click.stop="goToDetail(item.id, item.spaceId)">
                                            <span class="btn-text">前往</span>
                                            <span class="btn-arrow">→</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>
                    <template #actions v-if="props.isPrivate">
                        <a-space @click="doShare(item.id)" v-if="canViewer">
                            <ShareAltOutlined />分享
                        </a-space>
                        <a-space @click="doSearch(item.id)" v-if="canViewer">
                            <search-outlined key="setting" />搜索
                        </a-space>
                        <a-space @click="doEdit(item.id)" v-if="canEdit">
                            <edit-outlined key="edit" />编辑
                        </a-space>
                        <a-space @click="doDelete(item.id)" v-if="canDelete">
                            <delete-outlined key="delete" />删除
                        </a-space>
                    </template>
                </a-card>
            </a-list-item>
        </template>
        <ShareModal :picture-url="currentUrl" ref="shareModalRef"/>
    </a-list>
</template>

<script setup>
import { ref, createVNode, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
    SearchOutlined,
    EditOutlined,
    ShareAltOutlined,
    DeleteOutlined,
    ExclamationCircleOutlined,
} from '@ant-design/icons-vue';
import { message, Modal } from 'ant-design-vue';
import request from '@/common/request';
import ShareModal from './ShareModal.vue';
const shareModalRef = ref();
const props = defineProps({
    data: {
        type: Array,
        default: () => [],
        required: true,
    },
    loading: {
        type: Boolean,
        default: true,
        required: true,
    },
    isPrivate: {
        type: Boolean,
        default: false,
        required: false
    },
    loadData: {
        type: Function,
        default: () => { },
        required: false
    },
    spaceId: {
        type: String,
        default: '',
        required: false
    },
    canDelete: {
        type: Boolean,
        default: false,
        required: false,
    },
    canUpload: {
        type: Boolean,
        default: false,
        required: false,
    },
    canViewer: {
        type: Boolean,
        default: false,
        required: false,
    },
    canEdit: {
        type: Boolean,
        default: false,
        required: false,
    },
    canManager: {
        type: Boolean,
        default: false,
        required: false,
    }
})
const pictureList = ref([]);
watch(() => props.data, () => {
    pictureList.value = props.data;
})
const deletedId = ref('');
const currentUrl = ref('');
const doSearch = (id) => {
    router.push(`/get/similar?id=${id}`)
}
const doEdit = (id) => {
    if (props.spaceId && props.spaceId !== '') {
        router.push('/uploadPicture?id=' + id + '&spaceId=' + props.spaceId)
    } else {
        router.push('/uploadPicture?id=' + id)
    }
}
const doDelete = (id) => {
    deletedId.value = id;
    Modal.confirm({
        title: '警告',
        icon: createVNode(ExclamationCircleOutlined),
        content: '您确认要删除这张图片',
        okText: '确认',
        cancelText: '取消',
        centered: true,
        onOk: deletePicture,
    });
}
const doShare = (id) => {
    currentUrl.value = `${window.location.protocol}//${window.location.host}/picture/${id}`
    if(shareModalRef.value){
        shareModalRef.value.openModal();
    }
}
const deletePicture = async () => {
    const res = await request.post('/api/picture/delete', { id: deletedId.value });
    if (res?.code === 200) {
        message.success('删除成功');
        if (pictureList.value.length > 1) {
            props.loadData();
        } else {
            //刷新页面
            if (props.spaceId && props.spaceId !== '') {
                router.replace(`/space/${props.spaceId}`)
            } else {
                router.replace('/')
            }
        }
    } else {
        message.error('删除失败')
    }
}
const router = useRouter();
const goToDetail = (id,spaceId) => {
    if (spaceId && spaceId !== '') {
        router.push(`/picture/${id}?spaceId=${spaceId}`)
    } else {
        router.push(`/picture/${id}`)
    }
}
</script>

<style scoped>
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
.ant-card {
    width: 100%;
    height: 100%;
    transform: translateY(5px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    border-radius: 8px;
    overflow: hidden;
}

/* 鼠标悬停时的状态 */
.ant-card:hover {
    transform: translateY(0);
    box-shadow: 0 12px 20px rgba(0, 0, 0, 0.15);
}

/* 悬停时图片可以略微放大 */
.ant-card:hover .responsive-image {
    transform: scale(1.03);
}

/* 确保列表网格自适应 */
.ant-list-grid .ant-col {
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