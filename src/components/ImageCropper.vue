<template>
    <a-modal :open="visible" @cancel="closeModal" :footer="false" title="裁剪图片" :centered="true">
        <div id="imageCropper" style="max-width: 512px;">
            <div class="cut">
                <!-- 图片裁剪组件 -->
                <vue-cropper ref="cropperRef" :img='props.picture.url' style="min-height: 400px;" :output-size="1"
                    output-type="png" :info="true" :full="false" :can-move="true" :can-move-box="true"
                    :fixed-box="false" :auto-crop="true" :center-box="true"></vue-cropper>
            </div>
            <!-- 裁剪按钮 -->
            <div class="test-button" style="margin-top: 15px; text-align: center;">
                <a-space>
                    <a-button type="primary" ghost @click="changeScale(1)">放大</a-button>
                    <a-button type="primary" ghost @click="changeScale(-1)">缩小</a-button>
                    <a-button type="primary" ghost @click="rotateLeft">左旋</a-button>
                    <a-button type="primary" ghost @click="rotateRight">右旋</a-button>
                    <a-button type="primary" ghost button @click="refreshCrop">重置</a-button>
                    <a-button type="primary" ghost @click="finish('blob')">查看</a-button>
                </a-space>
            </div>
            <div style="margin-top: 20px; text-align: center;">
                <a-button type="primary" @click="onSubmit" block style="max-width: 75%">保存</a-button>
            </div>
            <div class="model" v-if="model" @click="model = false">
                <div class="model-show">
                    <img :src="modelSrc" alt="加载中">
                </div>
            </div>
        </div>
    </a-modal>
</template>
<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { ref } from 'vue';
const cropperRef = ref();
const visible = ref(false)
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
const openModal = () => {
    visible.value = true;
}
const closeModal = () => {
    visible.value = false;
}
const onSubmit = () => {
    cropperRef.value?.getCropBlob(blob => {
        // do something
        console.log(blob);
        //将blob文件转化成标准的file文件
        const file = new File([blob], props.picture?.name + '.png', {
            type: blob.type,
            lastModified: Date.now(),
        })
        //执行上传文件
        uploadPicture({ file })
    })
}
//查看效果图函数
const model = ref(false);
const modelSrc = ref('');
const finish = (type) => {
    if (type === 'blob') {
        cropperRef.value?.getCropBlob((data) => {
            console.log(data);
            var img = window.URL.createObjectURL(data);
            model.value = true;
            modelSrc.value = img;
        });
    } else {
        cropperRef.value?.getCropData((data) => {
            model.value = true;
            modelSrc.value = data;
        });
    }
}
//重置图片函数
const refreshCrop = () => {
    // clear
    cropperRef.value?.refresh();
}
const uploadPicture = async ({ file }) => {
    try {
        // customRequest 中的 file 就是文件对象
        const res = await request.uploadPicture('/api/picture/upload', file, props.picture.id || '', props.spaceId);
        if ((res?.code ?? 500) === 200) {
            message.success('上传成功');
            // 如果返回了图片URL，设置到 imageUrl
            if (res.data && res.data.url) {
                // 重置尺寸，让新图片重新计算
                props.picture.url = res.data.url;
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
        visible.value = false;
    }
}
defineExpose({
    openModal,
})
const changeScale = (num) => {
    num = num || 1;
    cropperRef.value?.changeScale(num);
}
const rotateLeft = () => {
    cropperRef.value?.rotateLeft();
}
const rotateRight = () => {
    cropperRef.value?.rotateRight();
}
</script>

<style scoped>
.model {
    position: fixed;
    z-index: 10;
    width: 100vw;
    height: 100vh;
    overflow: auto;
    top: 0;
    left: 0;
    background: rgba(0, 0, 0, 0.8);
}

.model-show {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100vw;
    height: 100vh;
}

.model img {
    display: block;
    margin: auto;
    max-width: 80%;
    user-select: none;
    background-position: 0px 0px, 10px 10px;
    background-size: 20px 20px;
    background-image: linear-gradient(45deg, #eee 25%, transparent 25%, transparent 75%, #eee 75%, #eee 100%), linear-gradient(45deg, #eee 25%, white 25%, white 75%, #eee 75%, #eee 100%);
}
</style>