<template>
    <div id="addPicturePage">
        <ImageCropper :onSuccess="callback" :picture="picture" :space-id="spaceId" ref="cropperModalRef" :space="space" />
        <PictureOutPaintingModal :onSuccess="callback" :picture="picture" :space-id="spaceId" ref="outPaintingRef" />
        
        <div class="content-wrapper">
            <div class="upload-tabs">
                <button 
                    class="tab-btn" 
                    :class="{ active: activeKey === 'file' }"
                    @click="activeKey = 'file'"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="17 8 12 3 7 8"/>
                        <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    <span>本地上传</span>
                </button>
                <button 
                    class="tab-btn" 
                    :class="{ active: activeKey === 'url' }"
                    @click="activeKey = 'url'"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                    </svg>
                    <span>URL 上传</span>
                </button>
            </div>
            
            <div class="tab-content" v-show="activeKey === 'file'">
                <div class="section-card">
                    <div class="card-header">
                        <div class="header-left">
                            <h3 class="card-title">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                                    <circle cx="8.5" cy="8.5" r="1.5"/>
                                    <polyline points="21 15 16 10 5 21"/>
                                </svg>
                                {{ pictureId ? '修改图片' : '图片上传' }}
                            </h3>
                            <p class="card-desc">支持 JPG、PNG、WEBP 格式，最大 10MB</p>
                        </div>
                        <div class="space-label" v-if="spaceId">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                            </svg>
                            上传到: {{ spaceName }}
                        </div>
                    </div>
                    <div class="card-body">
                        <UploadPicturePage :uploadPictureVO="picture" :onSuccess="onSuccess" :space-id="spaceId" />
                    </div>
                </div>
            </div>
            
            <div class="tab-content url-upload" v-show="activeKey === 'url'">
                <div class="url-input-wrapper">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                    </svg>
                    <input 
                        v-model="url" 
                        placeholder="请输入图片 URL 地址"
                        @keydown.enter="upload"
                        class="url-input"
                    />
                    <AppButton type="primary" @click="upload">上传</AppButton>
                </div>
                <div class="url-preview" v-if="picture.url">
                    <img :src="picture.url" alt="预览" />
                </div>
            </div>
            
            <!-- 表单区域 -->
            <div class="form-section" v-if="formData.id">
                <div class="section-card">
                    <div class="card-header">
                        <div class="header-left">
                            <h3 class="card-title">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                                图片信息
                            </h3>
                            <p class="card-desc">完善图片信息，便于管理和检索</p>
                        </div>
                        <div class="header-actions">
                            <AppButton v-if="picture?.url" type="secondary" size="small" @click="previewVisible = true">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                                预览
                            </AppButton>
                            <AppButton type="secondary" size="small" @click="outPainting">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                                </svg>
                                AI 扩图
                            </AppButton>
                            <AppButton type="secondary" size="small" @click="cropper">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="6" cy="6" r="3"/>
                                    <circle cx="6" cy="18" r="3"/>
                                    <line x1="20" y1="4" x2="8.12" y2="15.88"/>
                                    <line x1="14.47" y1="14.48" x2="20" y2="20"/>
                                    <line x1="8.12" y1="8.12" x2="12" y2="12"/>
                                </svg>
                                裁剪
                            </AppButton>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="form-grid">
                            <div class="form-group">
                                <label class="form-label">名称</label>
                                <AppInput v-model="formData.name" placeholder="为您的图片起一个独特的名称" />
                            </div>
                            <div class="form-group">
                                <label class="form-label">分类</label>
                                <AppSelect
                                    v-model="formData.category"
                                    :options="categoryOptions"
                                    placeholder="选择或输入分类"
                                    clearable
                                    allow-create
                                />
                            </div>
                            <div class="form-group full-width">
                                <label class="form-label">简述</label>
                                <AppInput v-model="formData.introduction" placeholder="描述这张图片的内容、风格或创作灵感..." textarea :rows="3" />
                            </div>
                            <div class="form-group full-width">
                                <label class="form-label">标签</label>
                                <div class="tags-input-wrapper">
                                    <span v-for="(tag, index) in formData.tags" :key="index" class="tag-item">
                                        {{ tag }}
                                        <button @click="removeTag(index)" class="tag-remove">×</button>
                                    </span>
                                    <div class="tag-input-group">
                                        <AppSelect
                                            v-model="selectedTag"
                                            :options="tagOptions"
                                            placeholder="选择标签"
                                            @update:modelValue="addTag"
                                        />
                                        <input v-model="newTag" placeholder="输入新标签" @keydown.enter.prevent="addCustomTag" class="tag-input" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="form-actions">
                            <AppButton type="primary" block @click="onSubmit">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                                    <polyline points="17 21 17 13 7 13 7 21"/>
                                    <polyline points="7 3 7 8 15 8"/>
                                </svg>
                                保存并提交
                            </AppButton>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 图片预览 Modal -->
        <AppModal v-model="previewVisible" title="图片预览" size="large">
            <div class="modal-image-container" v-if="picture?.url" 
                 @wheel.prevent="handleWheel"
                 @dblclick="resetScale">
                <img :src="picture?.url" alt="预览图片" 
                     :style="{ transform: `translate(${translateX}px, ${translateY}px) scale(${scale})` }"
                     @mousedown.prevent="startDrag"
                     @mousemove="onDrag"
                     @mouseup="endDrag"
                     @mouseleave="endDrag" />
                <div class="zoom-hint">滚轮缩放 · 双击重置 · 拖拽移动 · 当前 {{ Math.round(scale * 100) }}%</div>
            </div>
        </AppModal>
    </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import UploadPicturePage from './UploadPicturePage.vue';
import request from '@/common/request';
import { useRoute, useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import ImageCropper from './ImageCropper.vue';
import PictureOutPaintingModal from './PictureOutPaintingModal.vue';
import AppButton from '@/components/ui/AppButton.vue';
import AppInput from '@/components/ui/AppInput.vue';
import AppSelect from '@/components/ui/AppSelect.vue';
import AppModal from '@/components/ui/AppModal.vue';

const picture = ref({});
const categoryOptions = ref([]);
const tagOptions = ref([]);
const route = useRoute();
const title = ref('上传图片');
const previewVisible = ref(false);

watch(previewVisible, (newVal) => {
    if (!newVal) {
        scale.value = 1;
        translateX.value = 0;
        translateY.value = 0;
    }
});

const activeKey = ref('file');
const url = ref('');
const spaceName = ref('');
const spaceId = ref(route.query.spaceId);
const pictureId = ref(route.query.id);
const space = ref({});
const selectedTag = ref('');
const newTag = ref('');
const scale = ref(1);

const handleWheel = (e) => {
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newScale = scale.value + delta;
    scale.value = Math.max(0.5, Math.min(3, newScale));
};

const resetScale = () => {
    scale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
};

const translateX = ref(0);
const translateY = ref(0);
const isDragging = ref(false);
const lastX = ref(0);
const lastY = ref(0);

const startDrag = (e) => {
    if (scale.value > 1) {
        isDragging.value = true;
        lastX.value = e.clientX;
        lastY.value = e.clientY;
    }
};

const onDrag = (e) => {
    if (isDragging.value) {
        const deltaX = e.clientX - lastX.value;
        const deltaY = e.clientY - lastY.value;
        
        let newX = translateX.value + deltaX;
        let newY = translateY.value + deltaY;
        
        const maxX = (scale.value - 1) * 200;
        const maxY = (scale.value - 1) * 150;
        
        newX = Math.max(-maxX, Math.min(maxX, newX));
        newY = Math.max(-maxY, Math.min(maxY, newY));
        
        translateX.value = newX;
        translateY.value = newY;
        
        lastX.value = e.clientX;
        lastY.value = e.clientY;
    }
};

const endDrag = () => {
    isDragging.value = false;
};

const formData = ref({
    name: '',
    introduction: '',
    category: '',
    tags: []
});

const addTag = (value) => {
    if (value) {
        formData.value.tags = formData.value.tags || [];
        if (!formData.value.tags.includes(value)) {
            formData.value.tags.push(value);
        }
    }
    selectedTag.value = '';
};

const addCustomTag = () => {
    if (newTag.value) {
        formData.value.tags = formData.value.tags || [];
        if (!formData.value.tags.includes(newTag.value)) {
            formData.value.tags.push(newTag.value);
        }
    }
    newTag.value = '';
};

const removeTag = (index) => {
    formData.value.tags.splice(index, 1);
};

onMounted(async () => {
    if (pictureId.value) {
        const res = await request.get('/api/picture/get/id', { id: pictureId.value });
        if (res.code === 200) {
            picture.value = res.data;
            formData.value = { ...res.data };
            title.value = '修改图片';
        } else {
            message.error('查询失败');
        }
    }
    if (spaceId.value) {
        const res = await request.get('/api/space/get/id', { id: spaceId.value });
        if (res?.code === 200) {
            spaceName.value = res.data.name;
            space.value = res.data;
        } else {
            message.error(`查询空间失败${res.message}`);
        }
    }
    
    const res = await request.get('/api/picture/get/recommend');
    if (res.code === 200) {
        const categories = res.data.categories || [];
        const tags = res.data.tags || [];
        categoryOptions.value = categories.map(c => ({ label: c, value: c }));
        tagOptions.value = tags.map(t => ({ label: t, value: t }));
    } else {
        message.error('获取分类数据失败');
    }
});

const cropperModalRef = ref();
const outPaintingRef = ref();
const router = useRouter();

const onSubmit = async () => {
    const res = await request.post('/api/picture/edit', {
        ...formData.value,
        spaceId: spaceId.value,
    });
    if (res?.code === 200) {
        message.success('提交成功');
        if (spaceId.value && spaceId.value !== '') {
            router.replace(`/space/${spaceId.value}`);
        } else {
            router.replace(`/picture/${picture.value.id}`);
        }
    } else {
        message.error(`提交失败:${res?.message}`);
    }
};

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
        url.value = '';
    } else {
        message.error(`上传失败:${res?.message}`);
    }
};

const onSuccess = (data) => {
    picture.value = data;
    formData.value.name = data.name;
    formData.value.id = data.id;
    formData.value.category = data.category || '';
    formData.value.introduction = data.introduction || '';
    formData.value.tags = data.tags || [];
};

const onFinishFailed = errorInfo => {
    message.error('缺少必填项');
};

const callback = (newPicture) => {
    picture.value = newPicture;
};

const cropper = () => {
    cropperModalRef.value?.openModal();
};

const outPainting = () => {
    outPaintingRef.value?.openModal();
};
</script>

<style scoped>
#addPicturePage {
    min-height: 100vh;
    background: transparent;
    padding: 24px;
    position: relative;
}

/* 内容区域 */
.content-wrapper {
    max-width: 800px;
    margin: 0 auto;
}

/* 上传 Tabs */
.upload-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    padding: 6px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: var(--radius-lg);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
}

.tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 14px 24px;
    background: transparent;
    border: none;
    border-radius: var(--radius-md);
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    transition: all var(--transition-base);
}

.tab-btn:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.1);
}

.tab-btn.active {
    background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
    color: white;
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
}

/* Tab 内容 */
.tab-content {
    animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

/* URL 上传 */
.url-upload {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.url-input-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: var(--radius-lg);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
}

.url-input-wrapper svg {
    color: rgba(255, 255, 255, 0.7);
    flex-shrink: 0;
}

.url-input {
    flex: 1;
    padding: 8px;
    background: transparent;
    border: none;
    outline: none;
    font-family: var(--font-body);
    font-size: 15px;
    color: #fff;
}

.url-input::placeholder {
    color: rgba(255, 255, 255, 0.5);
}

.url-preview {
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    padding: 16px;
}

.url-preview img {
    width: 100%;
    max-height: 400px;
    object-fit: contain;
    border-radius: var(--radius-md);
}

/* 卡片样式 */
.section-card {
    background: rgba(255, 255, 255, 0.08);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    border: 1px solid rgba(255, 255, 255, 0.12);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 20px 24px;
    background: rgba(0, 0, 0, 0.2);
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.card-header .space-label {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: rgba(255, 255, 255, 0.15);
    border-radius: var(--radius-full);
    font-size: 14px;
    color: #fff;
    white-space: nowrap;
}

.header-left {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.card-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 600;
    color: #fff;
    margin: 0;
}

.card-title svg {
    color: var(--accent-primary);
}

.card-desc {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.7);
    margin: 0;
}

.header-actions {
    display: flex;
    gap: 8px;
}

.card-body {
    padding: 24px;
}

/* 表单样式 */
.form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
    margin-bottom: 24px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.form-group.full-width {
    grid-column: 1 / -1;
}

.form-label {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: #fff;
}

.form-section :deep(.app-input__wrapper),
.form-section :deep(.app-select__wrapper) {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.15);
}

.form-section :deep(.app-input__field),
.form-section :deep(.app-select__value) {
    color: #fff;
}

.form-section :deep(.app-input__field::placeholder),
.form-section :deep(.app-select__value) {
    color: rgba(255, 255, 255, 0.5);
}

.tags-input-wrapper {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 14px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: var(--radius-sm);
    min-height: 48px;
    align-items: center;
    position: relative;
    z-index: 1;
}

.tag-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: #fff;
    border-radius: 20px;
    font-size: 13px;
}

.tag-remove {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.7);
    cursor: pointer;
    padding: 0;
    font-size: 16px;
    line-height: 1;
}

.tag-input-group {
    display: flex;
    gap: 8px;
    flex: 1;
    min-width: 200px;
    position: relative;
    z-index: 2;
}

.tag-input-group .app-select {
    min-width: 120px;
}

.tag-input-group .app-select__wrapper {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.25);
    padding: 6px 10px;
    min-height: unset;
    height: 32px;
}

.tag-input-group .app-select__value {
    color: #fff;
    font-size: 13px;
}

.tag-input-group .app-select__arrow {
    color: rgba(255, 255, 255, 0.7);
}

.tag-input-group .app-select__dropdown {
    background: rgba(30, 30, 40, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
}

.tag-input-group .app-select__option {
    color: rgba(255, 255, 255, 0.8);
}

.tag-input-group .app-select__option:hover {
    background: rgba(255, 255, 255, 0.1);
    color: var(--accent-primary);
}

.tag-input-group .app-select__option--selected {
    background: rgba(249, 115, 22, 0.2);
    color: var(--accent-primary);
}

.tag-input {
    flex: 1;
    min-width: 100px;
    padding: 6px 10px;
    background: rgba(255, 255, 255, 0.15);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: var(--radius-sm);
    font-family: var(--font-body);
    font-size: 13px;
    color: #fff;
    outline: none;
    z-index: 1;
    position: relative;
}

.tag-input:focus {
    border-color: var(--accent-primary);
}

.tag-input::placeholder {
    color: rgba(255, 255, 255, 0.5);
}

/* 预览弹窗 */
.modal-image-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 16px;
    width: 100%;
    height: 70vh;
    cursor: grab;
    overflow: hidden;
}

.modal-image-container:active {
    cursor: grabbing;
}

.modal-image-container img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    transition: transform 0.1s ease-out;
    border-radius: var(--radius-md);
    user-select: none;
    cursor: move;
}

.zoom-hint {
    margin-top: 12px;
    font-size: 12px;
    color: var(--text-tertiary);
    background: var(--bg-tertiary);
    padding: 6px 12px;
    border-radius: var(--radius-sm);
}
</style>