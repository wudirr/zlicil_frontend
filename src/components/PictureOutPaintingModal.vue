<template>
    <div id="pictureOutPaintingModal">
        <a-modal :open="visible" @cancel="closeModal" :footer="false" style="min-width: 1024px">
            <h1 style="text-align: center; color: #80a6ec;">AI扩图</h1>
            <a-row :gutter="[16, 16]">
                <a-col :span="span">
                    <h3>原始图片</h3>
                    <div>
                        <img :src="props.picture?.url" style="width: 100%; height: 100%; object-fit: cover;"></img>
                    </div>
                </a-col>
                <a-col :span="span" v-if="outPaintingUrl">
                    <h3>扩充结果</h3>
                    <div>
                        <img :src="outPaintingUrl"
                            style="width: 100%; height: 100%; object-fit: cover;cursor: pointer;"></img>
                    </div>
                </a-col>
            </a-row>
            <div style="margin-top: 16px;"></div>
            <a-flex justify="center" gap="16">
                <a-button type="primary" ghost :loading="loading" @click="onStart">开始生成</a-button>
                <a-button type="primary" @click="onSave" :loading="saveLoading" v-if="outPaintingUrl">保存结果</a-button>
            </a-flex>
            <a-flex justify="right">
                <a-button type="link" :loading="saveLoading" v-if="outPaintingUrl"
                    @click="openImagePreview(outPaintingUrl)">
                    <SearchOutlined />查看详情
                </a-button>
            </a-flex>
            <a-popconfirm title="开启之后扩图所需要的时间会增加" ok-text="开启" cancel-text="取消" @confirm="confirm">
                <a href="#"><span style="margin-bottom: 100px;">高级模式</span></a>
            </a-popconfirm>
            <CheckCircleTwoTone v-if="bestQuality" style="margin-left: 3px;" />
            <CloseCircleTwoTone v-else style="margin-left: 3px;" />
            <a-button type="link" @click="cancel">
                关闭高级模式
            </a-button>
            <a-card style="margin-top: 16px;">
                <a-typography-paragraph>
                    <h5 style="color: #80a6ec;">* 扩图的时候需要遵守下面的规则</h5>
                </a-typography-paragraph>
                <a-typography-paragraph>
                    * 图像格式: JPG、JPEG、PNG、HEIF、WEBP。
                </a-typography-paragraph>
                <a-typography-paragraph>
                    * 图像大小: 不超过10MB。
                </a-typography-paragraph>
                <a-typography-paragraph>
                    * 图像分辨率: 不低于512x512像素且不超过4096x4096像素。
                </a-typography-paragraph>
                <a-typography-paragraph>
                    * 图像单边长度范围：[512, 4096]，单位像素。
                </a-typography-paragraph>
            </a-card>
        </a-modal>
        <!-- 新增：图片预览遮罩层，独立于模态框，显示在最顶层 -->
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
    SearchOutlined,
    CheckCircleTwoTone,
    CloseCircleTwoTone,
} from '@ant-design/icons-vue';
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
const confirm = e => {
    bestQuality.value = true
};
const cancel = () => {
    bestQuality.value = false;
}
onUnmounted(() => {
    clearPolling();
})
</script>

<style scoped>
/* 最简单的版本 - 只加背景颜色 */
.ai-expand-simple {
    background-color: #f0f7ff;
    /* 浅蓝色背景 */
    padding: 20px 40px;
    border-radius: 12px;
    font-family: 'Microsoft YaHei', sans-serif;
    font-size: 32px;
    font-weight: bold;
    color: #80a6ec;
    /* 深蓝色文字 */
    display: inline-block;
}

/* 新增：图片预览遮罩层样式 */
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
    /* 确保在模态框之上（antd modal z-index 约为1000） */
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
</style>