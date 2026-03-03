<template>
    <div id="pictureOutPaintingModal">
        <AppModal v-model="visible" title="AI扩图" size="large">
            <div class="ai-expand-content">
                <div class="image-section" :class="{ 'has-result': outPaintingUrl }">
                    <div class="section-card" :class="{ 'full-width': !outPaintingUrl }">
                        <h3 class="section-title">{{ outPaintingUrl ? '原始图片' : '原图' }}</h3>
                        <div class="image-container">
                            <img :src="props.picture?.url" />
                        </div>
                    </div>
                    <div class="section-card" v-if="outPaintingUrl">
                        <h3 class="section-title">扩充结果</h3>
                        <div class="image-container">
                            <img :src="outPaintingUrl" @click="openImagePreview(outPaintingUrl)" />
                        </div>
                    </div>
                </div>
                
                <div class="action-section">
                    <div class="button-group">
                        <AppButton type="primary" :loading="loading" @click="onStart">
                            开始生成
                        </AppButton>
                        <AppButton v-if="outPaintingUrl" :loading="saveLoading" @click="onSave">
                            保存结果
                        </AppButton>
                    </div>
                    
                    <div class="mode-toggle">
                        <APopconfirm title="开启之后扩图所需要的时间会增加" ok-text="开启" cancel-text="取消" @confirm="confirm">
                            <a class="mode-link">高级模式</a>
                        </APopconfirm>
                        <CheckCircleTwoTone v-if="bestQuality" />
                        <CloseCircleTwoTone v-else />
                        <a class="mode-link-close" v-if="bestQuality" @click="cancel">关闭</a>
                    </div>
                    
                    <div class="tips-card">
                        <h5>扩图规则说明</h5>
                        <p>• 图像格式: JPG、JPEG、PNG、HEIF、WEBP</p>
                        <p>• 图像大小: 不超过10MB</p>
                        <p>• 图像分辨率: 不低于512x512像素且不超过4096x4096像素</p>
                        <p>• 图像单边长度范围: [512, 4096]，单位像素</p>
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
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { onMounted, onUnmounted, ref } from 'vue';
import {
    CheckCircleTwoTone,
    CloseCircleTwoTone,
} from '@ant-design/icons-vue';
import { Popconfirm as APopconfirm } from 'ant-design-vue';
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
const span = ref('');
const loading = ref(false);
const saveLoading = ref(false);
const outPaintingUrl = ref('');
const visible = ref(false)
const taskId = ref('');
const openModal = () => {
    visible.value = true;
}
const closeModal = () => {
    visible.value = false;
}
defineExpose({
    openModal,
})
//定义轮询计时器
let pollingTimer = null;
const bestQuality = ref(false);
const onStart = async () => {
    loading.value = true;
    //开始发送请求,创建扩图任务
    try {
        const res = await request.post('/api/picture/create/task', {
            parameters: {
                bestQuality: bestQuality.value
            },
            pictureId: props.picture?.id
        })
        if (res?.code === 200) {
            message.success('正在扩图,请耐心等待不要退出')
            taskId.value = res.data;
            //开始轮询查看任务是否返回结果
            startPolling();
        } else {
            message.error('操作失败' + res?.message);
            loading.value = false;
        }
    } catch (e) {
        loading.value = false;
    }
}
const onSave = async () => {
    saveLoading.value = true;
    //根据url进行上传
    try {
        const res = await request.post('/api/picture/upload/url', {
            url: outPaintingUrl.value,
            id: props.picture.id,
            spaceId: props.spaceId,
            prefixName: props.picture.name
        });
        message.success('保存中,请稍后...');
        if (res?.code === 200) {
            message.success('保存成功');
            //执行回调函数
            props.onSuccess(res.data);
            outPaintingUrl.value = ''
        } else {
            message.error(`保存失败:${res?.message}`);
        }
    } finally {
        visible.value = false;
        saveLoading.value = false;
    }
}
//----- 轮询方法 3s一次 -----
const startPolling = () => {
    if (!taskId.value) return;
    try {
        pollingTimer = setInterval(async () => {
            //发送请求
            const res = await request.get('/api/picture/get/task/result', {
                taskId: taskId.value
            })
            if (res?.code === 200) {
                const output = res.data.output;
                if (output.taskStatus === 'SUCCEEDED') {
                    //图片处理成功
                    outPaintingUrl.value = output.outputImageUrl;
                    span.value = 12;
                    loading.value = false;
                    //执行清理函数
                    clearPolling();
                } else if (output.taskStatus === 'FAILED') {
                    alert('fail')
                    //图片处理失败
                    message.error('扩图失败');
                    loading.value = false;
                    clearPolling();
                }
            } else {
                //清理轮询
                message.error(`扩图失败:${res?.message}`);
                loading.value = false;
                clearPolling();
            }
        }, 3000)
    } catch (e) {
        //执行清理函数
        console.error('轮询失败', e);
        message.error('扩图失败');
        loading.value = false;
        clearPolling();
    }

}
const clearPolling = () => {
    //清理轮询的函数
    if (pollingTimer) {
        clearInterval(pollingTimer);
        pollingTimer = null;
        taskId.value = null;
    }
}
// 新增：控制图片预览遮罩层的显示与隐藏
const previewVisible = ref(false);
const previewUrl = ref('');

// 新增：打开图片预览的方法
const openImagePreview = (url) => {
    previewUrl.value = url;
    previewVisible.value = true;
    // 可选：禁止背景滚动
    document.body.style.overflow = 'hidden';
};

// 新增：关闭图片预览的方法
const closeImagePreview = () => {
    previewVisible.value = false;
    previewUrl.value = '';
    // 恢复背景滚动
    document.body.style.overflow = '';
};
// ---- 气泡确认框函数 ----
const confirm = () => {
    bestQuality.value = true;
    message.success('已开启高级模式');
};

const cancel = () => {
    bestQuality.value = false;
};

onUnmounted(() => {
    clearPolling();
})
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
    object-fit: cover;
    cursor: pointer;
    transition: transform var(--transition-fast);
}

.image-container img:hover {
    transform: scale(1.02);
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
    cursor: pointer;
    font-size: 14px;
}

.mode-link:hover {
    text-decoration: underline;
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
    .image-section {
        grid-template-columns: 1fr;
    }
}
</style>