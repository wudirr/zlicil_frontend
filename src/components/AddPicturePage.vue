<template>
    <div id="addPicturePage">
        <ImageCropper :onSuccess="callback" :picture="picture" :space-id="spaceId" ref="cropperModalRef" />
        <PictureOutPaintingModal :onSuccess="callback" :picture="picture" :space-id="spaceId" ref="outPaintingRef" />
        <div class="page-header">
            <div class="header-content">
                <h1 class="page-title">
                    <span class="title-icon">🎨</span>
                    {{ title }}
                </h1>
                <p class="page-subtitle">上传您的精美图片，让艺术在云端绽放</p>
                <div style="margin-top: 10px;"></div>
                <span v-if="spaceId">图片将上传到:{{ spaceName }}</span>
            </div>
        </div>
        <div class="content-wrapper">
            <a-tabs v-model:activeKey="activeKey">
                <a-tab-pane key="file" tab="根据文件上传图片">
                    <!-- 上传区域 -->
                    <div class="upload-section">
                        <div class="section-card">
                            <div class="card-header">
                                <h3 class="card-title">
                                    <span class="icon">📸</span>
                                    图片上传
                                </h3>
                                <p class="card-desc">支持 JPG、PNG、WEBP 格式，最大 10MB</p>
                            </div>
                            <div class="card-body">
                                <UploadPicturePage :uploadPictureVO="picture" :onSuccess="onSuccess"
                                    :space-id="spaceId" />
                            </div>
                        </div>
                    </div>
                </a-tab-pane>
                <a-tab-pane key="url" tab="根据url上传图片" style="text-align: center;">
                    <a-input-search v-model:value="url" placeholder="请输入图片url" enter-button="上传" size="large"
                        @search="upload" @press-enter="upload" :allow-clear="true" style="width: 666px">
                        <template #clearIcon>
                            <DeleteOutlined />
                        </template></a-input-search>
                    <div style="margin-top: 5px;"></div>
                    <img v-if="picture.url" :src="picture.url"
                        style="width:100%; height: 100%;max-height: 480px; object-fit: contain;"></img>
                </a-tab-pane>
            </a-tabs>
            <!-- 表单区域 -->
            <div class="form-section" v-if="formData.id">
                <div class="section-card">
                    <div class="card-header">
                        <div class="header-left">
                            <h3 class="card-title">
                                <span class="icon">✏️</span>
                                图片信息
                            </h3>
                            <p class="card-desc">完善图片信息，便于管理和检索</p>
                        </div>
                        <a-space>
                            <a-button type="primary" ghost @click="outPainting">AI扩图
                                <template #icon>
                                    <HighlightOutlined />
                                </template>
                            </a-button>
                            <a-button type="link" @click="cropper">裁剪图片
                                <template #icon>
                                    <ScissorOutlined />
                                </template>
                            </a-button>
                        </a-space>
                        <!-- 预览提示按钮 -->
                        <div v-if="picture?.url" class="preview-tip" @click="previewVisible = true">
                            <span class="preview-icon">🔍</span>
                            <span class="preview-text">预览</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <a-form :model="formData" name="pictureForm" autocomplete="off" layout="vertical"
                            @finish="onSubmit" @finishFailed="onFinishFailed">
                            <a-form-item label="名称" name="name" class="form-item-custom">
                                <a-input v-model:value="formData.name" placeholder="为您的图片起一个独特的名称" size="large"
                                    class="custom-input" />
                            </a-form-item>

                            <a-form-item label="简述" name="introduction" class="form-item-custom"
                                :rules="[{ required: true, message: '填写简述' }]">
                                <a-textarea v-model:value="formData.introduction" placeholder="描述这张图片的内容、风格或创作灵感..."
                                    size="large" :auto-size="{ minRows: 2, maxRows: 4 }" class="custom-textarea" />
                            </a-form-item>

                            <a-form-item label="分类" name="category" class="form-item-custom"
                                :rules="[{ required: true, message: '标明分类' }]">
                                <a-auto-complete v-model:value="formData.category" :options="categoryOptions"
                                    placeholder="选择或输入分类，如：风景、人物、抽象..." :backfill="true" :allowClear="true" size="large"
                                    class="custom-input" />
                            </a-form-item>
                            <a-form-item label="标签" name="tags" class="form-item-custom"
                                :rules="[{ required: true, message: '指定标签' }]">
                                <a-select mode="tags" v-model:value="formData.tags" placeholder="添加标签，用回车分隔"
                                    :options="tagOptions" size="large" class="custom-select"
                                    :max-tag-count="maxTagCount">
                                </a-select>
                            </a-form-item>

                            <a-form-item class="submit-item">
                                <a-button type="primary" html-type="submit" size="large" block class="submit-btn">
                                    <span class="btn-icon">✨</span>
                                    保存并提交
                                </a-button>
                            </a-form-item>
                        </a-form>
                    </div>
                </div>
            </div>
        </div>

        <!-- 图片预览 Modal -->
        <a-modal v-model:open="previewVisible" :footer="null" :width="'90%'" :centered="true" :closable="true"
            class="image-preview-modal" @cancel="previewVisible = false">
            <template #title>
                <span>图片预览</span>
            </template>
            <div class="modal-image-container">
                <a-image v-if="picture?.url" :src="picture?.url" alt="预览图片" :preview="false"
                    style="max-width: 100%; max-height: 80vh; object-fit: contain;" />
            </div>
        </a-modal>
    </div>
</template>

<script setup>
import {
    ScissorOutlined,
    HighlightOutlined
} from '@ant-design/icons-vue';
import { onMounted, reactive, ref, watch } from 'vue';
import UploadPicturePage from './UploadPicturePage.vue';
import request from '@/common/request';
import { useRoute, useRouter } from 'vue-router';
import { Form, message } from 'ant-design-vue';
import ImageCropper from './ImageCropper.vue';
import PictureOutPaintingModal from './PictureOutPaintingModal.vue';
const picture = ref({});
const name = ref('');
const categoryOptions = ref([]);
const tagOptions = ref([]);
const route = useRoute();
const title = ref('上传图片');
const previewVisible = ref(false);
const maxTagCount = ref(5);
const activeKey = ref('file');
const url = ref('');
const spaceName = ref('')
const spaceId = ref(route.query.spaceId);
const pictureId = ref(route.query.id)
onMounted(async () => {
    if (pictureId.value) {
        const res = await request.get('/api/picture/get/id', { id: pictureId.value });
        if (res.code === 200) {
            picture.value = res.data;
            formData.value = res.data;
            console.log(formData.value);
            title.value = '修改图片'
        } else {
            message.error('查询失败')
        }
    }
    if (spaceId.value) {
        const res = await request.get('/api/space/get/id', { id: spaceId.value });
        if (res?.code === 200) {
            spaceName.value = res.data.name;
        } else {
            message.error(`查询空间失败${res.message}`)
        }
    }
    const res = await request.get('/api/picture/get/recommend')
    if (res.code === 200) {
        console.log(res.data.categories)
        const categories = res.data.categories;
        const tags = res.data.tags;
        categories.forEach((category) => {
            categoryOptions.value.push({
                value: category
            })
        })
        tags.forEach((tag) => {
            tagOptions.value.push({
                value: tag
            })
        })
    } else {
        message.error('获取分类数据失败');
    }
})
const cropperModalRef = ref();
const outPaintingRef = ref();
const router = useRouter();
const onSubmit = async () => {
    const res = await request.post('/api/picture/edit', formData.value);
    if (res?.code === 200) {
        message.success('提交成功');
        if (spaceId.value && spaceId.value !== '') {
            router.replace(`/space/${spaceId.value}`)
        } else {
            router.replace(`/picture/${picture.value.id}`)
        }
    } else {
        message.error(`提交失败:${res.message}`)
    }
}
const upload = async () => {
    const res = await request.post('/api/picture/upload/url', {
        url: url.value,
        id: picture.value.id,
        spaceId: spaceId.value
    });
    if (res?.code === 200) {
        message.success('上传成功');
        picture.value = res?.data;
        formData.value.name = res.data.name;
        formData.value.id = res.data.id;
        url.value = ''
    } else {
        message.error(`上传失败:${res?.message}`);
    }
}
const onSuccess = (data) => {
    picture.value = data;
    formData.value.name = data.name;
    formData.value.id = data.id;
}
const formData = ref({

})
const onFinishFailed = errorInfo => {
    message.error('缺少必填项')
};
const callback = (newPicture) => {
    picture.value = newPicture;
}
//裁剪事件
const cropper = () => {
    cropperModalRef.value?.openModal();
}
//扩图事件
const outPainting = () => {
    outPaintingRef.value?.openModal();
}
</script>

<style scoped>
#addPicturePage {
    height: 100vh;
    background: #fafafa;
    background-image:
        repeating-linear-gradient(45deg,
            transparent,
            transparent 10px,
            rgba(0, 0, 0, 0.02) 10px,
            rgba(0, 0, 0, 0.02) 20px);
    padding: 16px;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

/* 背景装饰 */
#addPicturePage::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background:
        radial-gradient(circle at 20% 30%, rgba(0, 0, 0, 0.01) 0%, transparent 50%),
        radial-gradient(circle at 80% 70%, rgba(0, 0, 0, 0.01) 0%, transparent 50%);
    pointer-events: none;
}

/* 页面头部 */
.page-header {
    max-width: 1200px;
    margin: 0 auto 16px;
    padding: 12px 0 8px;
    position: relative;
    z-index: 1;
    flex-shrink: 0;
}

.header-content {
    text-align: center;
}

.page-title {
    font-size: 24px;
    font-weight: 700;
    color: #2c3e50;
    margin: 0 0 6px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.title-icon {
    font-size: 28px;
    animation: float 3s ease-in-out infinite;
}

@keyframes float {

    0%,
    100% {
        transform: translateY(0px);
    }

    50% {
        transform: translateY(-10px);
    }
}

.page-subtitle {
    font-size: 12px;
    color: #7f8c8d;
    margin: 0;
    font-weight: 400;
}

/* 内容区域 */
.content-wrapper {
    max-width: 1200px;
    margin: 0 auto;
    position: relative;
    z-index: 1;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
    min-height: 0;
}

/* 上传区域 */
.upload-section {
    margin-bottom: 16px;
    flex-shrink: 0;
    max-height: 30vh;
    position: relative;
}

/* 预览提示按钮 */
.preview-tip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 4px 12px;
    background: #ffffff;
    border: 1px solid #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    user-select: none;
    flex-shrink: 0;
    margin-left: 12px;
}

.preview-tip:hover {
    background: #f0f0f0;
    border-color: #4a5568;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.preview-icon {
    font-size: 14px;
}

.preview-text {
    font-size: 12px;
    color: #4a5568;
    font-weight: 500;
}

.preview-tip:hover .preview-text {
    color: #2d3748;
}

/* 预览 Modal 样式 */
.image-preview-modal :deep(.ant-modal-body) {
    padding: 24px;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}

.modal-image-container {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}

/* 表单区域 */
.form-section {
    animation: fadeInUp 0.6s ease-out;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* 卡片样式 */
.section-card {
    background: #ffffff;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
    overflow: hidden;
    transition: all 0.3s ease;
    backdrop-filter: blur(10px);
}

.section-card:hover {
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.16);
    transform: translateY(-2px);
}

.card-header {
    padding: 12px 20px;
    background: #f8f9fa;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
    flex-shrink: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.header-left {
    flex: 1;
}

.card-title {
    font-size: 16px;
    font-weight: 600;
    color: #2c3e50;
    margin: 0 0 2px 0;
    display: flex;
    align-items: center;
    gap: 6px;
}

.card-title .icon {
    font-size: 18px;
}

.card-desc {
    font-size: 11px;
    color: #7f8c8d;
    margin: 0;
    font-weight: 400;
}

.card-body {
    padding: 16px 20px;
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: visible;
    min-height: 0;
}

.card-body :deep(.ant-form) {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow: hidden;
}

/* 表单样式 */
.form-item-custom {
    margin-bottom: 16px;
}

/* 标签输入框后的间距 - 精确48px */
.form-item-custom:nth-last-child(2) {
    margin-bottom: 48px;
}

.form-item-custom :deep(.ant-form-item-label) {
    padding-bottom: 8px;
}

.form-item-custom :deep(.ant-form-item-label > label) {
    font-size: 15px;
    font-weight: 500;
    color: #34495e;
}

/* 输入框样式 */
.custom-input :deep(.ant-input),
.custom-textarea :deep(.ant-input) {
    border-radius: 8px;
    border: 2px solid #e1e8ed;
    transition: all 0.3s ease;
    font-size: 15px;
}

.custom-input :deep(.ant-input):hover,
.custom-textarea :deep(.ant-input):hover {
    border-color: #4a5568;
}

.custom-input :deep(.ant-input):focus,
.custom-input :deep(.ant-input-focused),
.custom-textarea :deep(.ant-input):focus,
.custom-textarea :deep(.ant-input-focused) {
    border-color: #2d3748;
    box-shadow: 0 0 0 3px rgba(45, 55, 72, 0.1);
}

/* 选择框样式 */
.custom-select :deep(.ant-select-selector) {
    border-radius: 8px;
    border: 2px solid #e1e8ed;
    transition: all 0.3s ease;
}

.custom-select :deep(.ant-select-selector):hover {
    border-color: #4a5568;
}

.custom-select :deep(.ant-select-focused .ant-select-selector) {
    border-color: #2d3748;
    box-shadow: 0 0 0 3px rgba(45, 55, 72, 0.1);
}

/* 提交按钮 */
.submit-item {
    margin-top: 0;
    margin-bottom: 0;
    flex-shrink: 0;
}

.submit-btn {
    height: 44px;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 600;
    background: #2d3748;
    border: none;
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(45, 55, 72, 0.2);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.submit-btn:hover {
    background: #1a202c;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(45, 55, 72, 0.3);
}

.submit-btn:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(45, 55, 72, 0.2);
}

.btn-icon {
    font-size: 18px;
}

/* 响应式设计 */
@media (max-width: 768px) {
    #addPicturePage {
        padding: 16px;
    }

    .page-title {
        font-size: 28px;
    }

    .card-body {
        padding: 24px 20px;
    }

    .card-header {
        padding: 20px 24px;
    }
}
</style>