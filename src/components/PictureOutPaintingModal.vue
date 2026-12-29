<template>
    <div id="pictureOutPaintingModal">
        <AppModal v-model="visible" title="AI扩图" size="large">
            <div class="ai-expand-content">
                <div class="image-section" :class="{ 'has-result': outPaintingUrl }">
                    <div class="section-card" :class="{ 'full-width': !outPaintingUrl }">
                        <h3 class="section-title">{{ outPaintingUrl ? '原始图片' : '原图' }}</h3>
                        <div class="image-container">
                            <img :src="props.picture?.url" alt="原图" @click="openImagePreview(props.picture.url)" />
                        </div>
                    </div>
                    <div class="section-card" v-if="outPaintingUrl">
                        <h3 class="section-title">扩图结果</h3>
                        <div class="image-container">
                            <img :src="outPaintingUrl" alt="扩图结果" @click="openImagePreview(outPaintingUrl)" />
                        </div>
                    </div>
                </div>
                
                <div class="action-section">
                    <div class="button-group">
                        <AppButton type="primary" :loading="loading" :disabled="saveLoading || !props.picture?.id" @click="onStart">
                            {{ outPaintingUrl ? '重新生成' : '开始生成' }}
                        </AppButton>
                        <AppButton v-if="outPaintingUrl" :loading="saveLoading" @click="onSave">
                            保存结果
                        </AppButton>
                    </div>
                    
                    <p v-if="loading" role="status">千问正在向四周扩图，请稍候…</p>
                    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>

                    <div class="mode-toggle" aria-disabled="true" title="当前模型暂不支持高级模式">
                        <span class="mode-link">高级模式</span>
                        <CloseCircleTwoTone />
                    </div>

                    <div class="tips-card">
                        <h5>扩图规则说明</h5>
                        <p>• 以原图为中心，向上下左右延展画面。原图宽高比需在 1:8 至 8:1 之间。</p>
                        <p>• AI 可能调整原图细节，点击图片可放大对比。</p>
                        <p>• 保存结果将替换原图，请在确认效果后保存。</p>
                    </div>
                </div>
            </div>
        </AppModal>
        
        <div v-if="previewVisible" class="image-preview-overlay" @click="closeImagePreview">
            <img :src="previewUrl" alt="预览大图" @click.stop />
            <span class="preview-close-btn" @click="closeImagePreview">&times;</span>
        </div>
    </div>
</template>

<script setup>
import myAxios from '@/common/myAxios';
import { message } from 'ant-design-vue';
import { onUnmounted, ref, watch } from 'vue';
import { CloseCircleTwoTone } from '@ant-design/icons-vue';
import AppModal from '@/components/ui/AppModal.vue';
import AppButton from '@/components/ui/AppButton.vue';
const props = defineProps({
    picture: {
        type: Object,
        default: () => { },
        required: true
    },
    //成功回调函数
    onSuccess: {
        type: Function,
        default: () => ({}),
        required: true,
    },
    spaceId: {
        type: String,
        default: '',
        required: true,
    },
})
const tasksUrl = '/api/picture/v2/outpainting/tasks';
const requestConfig = { timeout: 40000 };
const visible = ref(false);
const loading = ref(false);
const saveLoading = ref(false);
const outPaintingUrl = ref('');
const errorMessage = ref('');
const previewUrl = ref('');
const previewVisible = ref(false);

let timer;
let revision = 0;
let taskId = '';
let deadline = 0;

const openModal = () => {
    visible.value = true;
};
defineExpose({ openModal });

const openImagePreview = (url) => {
    previewUrl.value = url;
    previewVisible.value = true;
};
const closeImagePreview = () => {
    previewVisible.value = false;
    previewUrl.value = '';
};

const reset = () => {
    revision++;
    clearTimeout(timer);
    taskId = '';
    loading.value = false;
    saveLoading.value = false;
    outPaintingUrl.value = '';
    errorMessage.value = '';
    closeImagePreview();
};

const fail = (text) => {
    loading.value = false;
    errorMessage.value = text || '扩图失败，请稍后重试';
};

const poll = async (current) => {
    if (!visible.value || current !== revision) return;
    if (Date.now() >= deadline) {
        fail('扩图等待超时，请稍后重试');
        return;
    }
    try {
        const res = await myAxios.get(`${tasksUrl}/${taskId}`, requestConfig);
        if (current !== revision) return;
        if (res?.code !== 200) return fail(res?.message);
        const result = res.data;
        if (result?.taskStatus === 'SUCCEEDED' && result.outputImageUrl) {
            outPaintingUrl.value = result.outputImageUrl;
            loading.value = false;
        } else if (['PENDING', 'RUNNING'].includes(result?.taskStatus)) {
            if (visible.value) timer = setTimeout(() => poll(current), 3000);
        } else {
            fail(result?.message);
        }
    } catch {
        if (current === revision) fail('无法查询扩图进度，请检查网络后重试');
    }
};

const onStart = async () => {
    if (loading.value || saveLoading.value || !props.picture?.id) return;
    reset();
    const current = revision;
    loading.value = true;
    try {
        const res = await myAxios.post(tasksUrl, { pictureId: props.picture.id }, requestConfig);
        if (current !== revision) return;
        if (res?.code !== 200 || !res.data) return fail(res?.message);
        taskId = res.data;
        deadline = Date.now() + 5 * 60 * 1000;
        if (visible.value) timer = setTimeout(() => poll(current), 3000);
    } catch {
        if (current === revision) fail('创建扩图任务失败，请检查网络后重试');
    }
};

const onSave = async () => {
    if (saveLoading.value || !taskId || !outPaintingUrl.value) return;
    const current = revision;
    saveLoading.value = true;
    errorMessage.value = '';
    try {
        const res = await myAxios.post(`${tasksUrl}/${taskId}/save`, null, { timeout: 90000 });
        if (current !== revision) return;
        if (res?.code !== 200 || !res.data) {
            errorMessage.value = res?.message || '保存失败，请重试';
            return;
        }
        message.success('保存成功');
        visible.value = false;
        reset();
        props.onSuccess(res.data);
    } catch {
        if (current === revision) errorMessage.value = '保存失败，请检查网络后重试';
    } finally {
        if (current === revision) saveLoading.value = false;
    }
};

// 关闭时暂停轮询，同一张图重新打开时继续查询，避免重复创建付费任务。
watch(visible, (opened) => {
    if (!opened) {
        clearTimeout(timer);
        closeImagePreview();
    } else if (loading.value && taskId) {
        poll(++revision);
    }
});
watch(() => [props.picture?.id, props.picture?.url], reset);
onUnmounted(reset);
</script>

<style scoped>
.ai-expand-content {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.image-section {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
}

.image-section.has-result {
    grid-template-columns: 1fr 1fr;
}

.section-card {
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
    padding: 16px;
    border: 1px solid var(--border-color);
}

.section-card.full-width {
    max-width: 600px;
    margin: 0 auto;
}

.section-title {
    font-family: var(--font-display);
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 12px 0;
}

.image-container {
    width: 100%;
    height: 300px;
    border-radius: var(--radius-md);
    overflow: hidden;
}

.image-container img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    cursor: pointer;
    transition: transform var(--transition-fast);
}

.action-section p[role] {
    margin: 0;
    font-size: 14px;
    color: var(--text-secondary);
}

.action-section p[role="alert"] {
    color: var(--error-color, #cf4040);
}

.action-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}

.button-group {
    display: flex;
    gap: 12px;
}

.mode-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
}

.mode-link {
    color: var(--accent-primary);
    cursor: not-allowed;
    font-size: 14px;
}

.tips-card {
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    padding: 16px;
    width: 100%;
    max-width: 500px;
}

.tips-card h5 {
    font-size: 14px;
    font-weight: 600;
    color: var(--accent-primary);
    margin: 0 0 12px 0;
}

.tips-card p {
    font-size: 13px;
    color: var(--text-secondary);
    margin: 4px 0;
    line-height: 1.6;
}

/* 图片预览遮罩层样式 */
.image-preview-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 10000;
    cursor: pointer;
}

.image-preview-overlay img {
    max-width: 90%;
    max-height: 90%;
    object-fit: contain;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    cursor: default;
}

.preview-close-btn {
    position: absolute;
    top: 30px;
    right: 50px;
    color: white;
    font-size: 48px;
    font-weight: 300;
    cursor: pointer;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    transition: all 0.2s;
    line-height: 1;
}

.preview-close-btn:hover {
    background: rgba(255, 255, 255, 0.4);
    transform: scale(1.1);
}

@media (max-width: 768px) {
    .image-section.has-result {
        grid-template-columns: 1fr;
    }
}
</style>
