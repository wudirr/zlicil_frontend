<template>
    <div id="uploadPicturePage">
        <a-upload v-model:file-list="fileList" name="avatar" list-type="picture-card" class="avatar-uploader"
            :show-upload-list="false" :customRequest="uploadPicture" :before-upload="beforeUpload" :style="uploadStyle">
            <img v-if="props.uploadPictureVO?.url" :src="props.uploadPictureVO?.url" alt="avatar"
                @load="handleImageLoad"
                style="width: 100%; height: 100%; max-height: 480px; object-fit:contain; display: block;" />
            <div v-else>
                <loading-outlined v-if="loading"></loading-outlined>
                <plus-outlined v-else></plus-outlined>
                <div class="ant-upload-text">上传或拖拽文件</div>
            </div>
        </a-upload>
    </div>
</template>
<script setup>
import { ref, computed, nextTick } from 'vue';
import { message } from 'ant-design-vue';
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons-vue';
import request from '@/common/request';

const fileList = ref([]);
const loading = ref(false);
const props = defineProps({
    uploadPictureVO: {
        type: Object,
        default: () => ({}),
        required: true,
    },
    spaceId: {
        type: String,
        default: '',
        required: true,
    },
    onSuccess: {
        type: Function,
        default: () => { },
        required: true,
    }
})
const imageDisplaySize = ref({ width: 0, height: 0 });
// 动态计算上传组件的样式
const uploadStyle = computed(() => {
    if (imageDisplaySize.value.width > 0 && imageDisplaySize.value.height > 0) {
        return {
            width: `${imageDisplaySize.value.width}px`,
            height: `${imageDisplaySize.value.height}px`,
        };
    }
    return {
        minWidth: '152px',
        minHeight: '152px',
    };
});

// 处理图片加载完成事件，计算实际显示尺寸
const handleImageLoad = (event) => {
    nextTick(() => {
        const img = event.target;

        // 获取图片的自然尺寸
        const naturalWidth = img.naturalWidth;
        const naturalHeight = img.naturalHeight;

        if (naturalWidth === 0 || naturalHeight === 0) return;

        // 获取父容器的宽度（上传组件的父容器）
        const uploadPage = document.getElementById('uploadPicturePage');
        const containerWidth = uploadPage ? uploadPage.clientWidth : window.innerWidth;
        const maxHeight = 480;

        let displayWidth, displayHeight;

        // 如果图片本身很小，直接使用图片的自然尺寸（不超过容器限制）
        if (naturalWidth <= containerWidth && naturalHeight <= maxHeight) {
            // 小图片直接使用自然尺寸
            displayWidth = naturalWidth;
            displayHeight = naturalHeight;
        } else {
            // 大图片需要缩放，保持宽高比
            // 先按宽度缩放
            displayWidth = containerWidth;
            displayHeight = (naturalHeight / naturalWidth) * displayWidth;

            // 如果高度超过限制，按高度缩放
            if (displayHeight > maxHeight) {
                displayHeight = maxHeight;
                displayWidth = (naturalWidth / naturalHeight) * displayHeight;
            }
        }

        // 确保最小尺寸（但不要强制放大小图片）
        displayWidth = Math.max(displayWidth, Math.min(152, naturalWidth));
        displayHeight = Math.max(displayHeight, Math.min(152, naturalHeight));

        // 更新显示尺寸
        imageDisplaySize.value = {
            width: Math.round(displayWidth),
            height: Math.round(displayHeight),
        };
    });
};
const beforeUpload = file => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/jpg';
    if (!isJpgOrPng) {
        message.error('You can only upload JPG file!');
    }
    const isLt2M = file.size / 1024 / 1024 < 10;
    if (!isLt2M) {
        message.error('Image must smaller than 10MB!');
    }
    return isJpgOrPng && isLt2M;
};
const uploadPicture = async ({ file }) => {
    try {
        loading.value = true;
        // customRequest 中的 file 就是文件对象
        const res = await request.uploadPicture('/api/picture/upload', file, props.uploadPictureVO.id || '',props.spaceId);
        if ((res?.code ?? 500) === 200) {
            message.success('上传成功');
            // 如果返回了图片URL，设置到 imageUrl
            if (res.data && res.data.url) {
                // 重置尺寸，让新图片重新计算
                imageDisplaySize.value = { width: 0, height: 0 };
                props.uploadPictureVO = res.data;
                // 通过回调通知父组件
                props.onSuccess(res.data);
            }
        } else {
            message.error(res.message || '上传失败');
        }
    } catch (error) {
        console.error('上传错误:', error);
        message.error('上传失败，请重试');
    } finally {
        loading.value = false;
    }
}
</script>
<style scoped>
#uploadPicturePage {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    padding: 20px 20px 0;
    position: relative;
    overflow: visible;
}

#uploadPicturePage :deep(.ant-upload) {
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 300px;
    width: 100%;
    position: relative;
    z-index: 1;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card) {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px dashed #d9d9d9;
    border-radius: 12px;
    background: #ffffff;
    transition: all 0.3s ease;
    position: relative;
    overflow: visible;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card):hover {
    border-color: #4a5568;
    background: #f8f9fa;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

#uploadPicturePage :deep(.ant-upload-select-picture-card)::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
    transition: left 0.5s;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card):hover::before {
    left: 100%;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card img) {
    display: block;
    max-width: 100%;
    max-height: 100%;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card img):hover {
    transform: scale(1.02);
}

#uploadPicturePage :deep(.ant-upload-select-picture-card .ant-upload) {
    border: none;
    background: transparent;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card i) {
    font-size: 48px;
    color: #4a5568;
    transition: all 0.3s ease;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card):hover i {
    color: #2d3748;
    transform: scale(1.1);
}

#uploadPicturePage :deep(.ant-upload-select-picture-card .ant-upload-text) {
    margin-top: 16px;
    color: #4a5568;
    font-size: 15px;
    font-weight: 500;
    transition: color 0.3s ease;
}

#uploadPicturePage :deep(.ant-upload-select-picture-card):hover .ant-upload-text {
    color: #2d3748;
}

/* 加载状态 */
#uploadPicturePage :deep(.ant-upload-select-picture-card .anticon-loading) {
    color: #4a5568;
    font-size: 48px;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}

/* 响应式 */
@media (max-width: 768px) {
    #uploadPicturePage {
        padding: 12px;
    }

    #uploadPicturePage :deep(.ant-upload-select-picture-card i) {
        font-size: 36px;
    }

    #uploadPicturePage :deep(.ant-upload-select-picture-card .ant-upload-text) {
        font-size: 14px;
        margin-top: 12px;
    }
}
</style>