<template>
    <div id="addPicturePage">
        <ImageCropper :onSuccess="callback" :picture="picture" :space-id="spaceId" ref="cropperModalRef" :space="space" />
        <PictureOutPaintingModal :onSuccess="callback" :picture="picture" :space-id="spaceId" ref="outPaintingRef" />
        
        <div class="page-header">
            <div class="header-content">
                <div class="title-wrapper">
                    <div class="title-icon">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                        </svg>
                    </div>
                    <h1 class="page-title">{{ title }}</h1>
                </div>
                <p class="page-subtitle">上传您的精美图片，让艺术在云端绽放</p>
                <div class="space-info" v-if="spaceId">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                    </svg>
                    <span>图片将上传到: {{ spaceName }}</span>
                </div>
            </div>
        </div>
        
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
                                图片上传
                            </h3>
                            <p class="card-desc">支持 JPG、PNG、WEBP 格式，最大 10MB</p>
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
                                        <select v-model="selectedTag" @change="addTag" class="tag-select">
                                            <option value="">选择标签</option>
                                            <option v-for="tag in tagOptions" :key="tag.value" :value="tag.value">
                                                {{ tag.label }}
                                            </option>
                                        </select>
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
            <div class="modal-image-container" v-if="picture?.url">
                <img :src="picture?.url" alt="预览图片" />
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
const activeKey = ref('file');
const url = ref('');
const spaceName = ref('');
const spaceId = ref(route.query.spaceId);
const pictureId = ref(route.query.id);
const space = ref({});
const selectedTag = ref('');
const newTag = ref('');

const formData = ref({
    name: '',
    introduction: '',
    category: '',
    tags: []
});

const addTag = () => {
    if (selectedTag.value && !formData.value.tags.includes(selectedTag.value)) {
        formData.value.tags.push(selectedTag.value);
    }
    selectedTag.value = '';
};

const addCustomTag = () => {
    if (newTag.value && !formData.value.tags.includes(newTag.value)) {
        formData.value.tags.push(newTag.value);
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
    background: var(--bg-primary);
    padding: 24px;
    position: relative;
}

/* 页面头部 */
.page-header {
    max-width: 800px;
    margin: 0 auto 32px;
    text-align: center;
}

.header-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
}

.title-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
}

.title-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
    border-radius: var(--radius-lg);
    color: white;
}

.page-title {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
}

.page-subtitle {
    font-size: 15px;
    color: var(--text-tertiary);
    margin: 0;
}

.space-info {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background: var(--bg-secondary);
    border-radius: var(--radius-full);
    font-size: 13px;
    color: var(--text-secondary);
    margin-top: 8px;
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
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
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
    color: var(--text-secondary);
    cursor: pointer;
    transition: all var(--transition-base);
}

.tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-tertiary);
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
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
}

.url-input-wrapper svg {
    color: var(--text-tertiary);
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
    color: var(--text-primary);
}

.url-input::placeholder {
    color: var(--text-tertiary);
}

.url-preview {
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: var(--bg-secondary);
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
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    overflow: hidden;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 20px 24px;
    background: var(--bg-tertiary);
    border-bottom: 1px solid var(--border-color);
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
    color: var(--text-primary);
    margin: 0;
}

.card-title svg {
    color: var(--accent-primary);
}

.card-desc {
    font-size: 13px;
    color: var(--text-tertiary);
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
    color: var(--text-primary);
}

.tags-input-wrapper {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 14px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    min-height: 48px;
    align-items: center;
}

.tag-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: rgba(249, 115, 22, 0.1);
    color: var(--accent-primary);
    border-radius: 20px;
    font-size: 13px;
}

.tag-remove {
    background: none;
    border: none;
    color: var(--accent-primary);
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
}

.tag-select {
    padding: 6px 10px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    font-family: var(--font-body);
    font-size: 13px;
    color: var(--text-primary);
    cursor: pointer;
    outline: none;
    min-width: 100px;
}

.tag-input {
    flex: 1;
    min-width: 100px;
    padding: 6px 10px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    font-family: var(--font-body);
    font-size: 13px;
    color: var(--text-primary);
    outline: none;
}

.tag-select:focus,
.tag-input:focus {
    border-color: var(--accent-primary);
}

.form-actions {
    margin-top: 8px;
}

/* 预览弹窗 */
.modal-image-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 16px;
}

.modal-image-container img {
    max-width: 100%;
    max-height: 70vh;
    object-fit: contain;
    border-radius: var(--radius-md);
}

/* 响应式 */
@media (max-width: 768px) {
    .form-grid {
        grid-template-columns: 1fr;
    }
    
    .upload-tabs {
        flex-direction: column;
    }
    
    .page-title {
        font-size: 24px;
    }
    
    .title-wrapper {
        flex-direction: column;
    }
}
</style>