<template>
    <AppModal v-model="visible" title="裁剪图片" size="large" :centered="true" @close="closeModal">
        <div id="imageCropper">
            <div class="cropper-container">
                <vue-cropper ref="cropperRef" :img='props.picture.url' :output-size="1"
                    output-type="png" :info="true" :full="false" :can-move="true" :can-move-box="true"
                    :fixed-box="false" :auto-crop="true" :center-box="true"></vue-cropper>
            </div>
            
            <div class="team-edit-section" v-if="props.space?.spaceType && props.space?.spaceType === SPACE_TYPE_ENUM.TEAM">
                <AppButton v-if="canEnterEdit" @click="enterEdit">加入编辑</AppButton>
                <AppButton v-if="canExitEdit" @click="closeEdit">退出编辑</AppButton>
                <span v-if="editUser?.id" class="editing-tip">{{ editUser.userName }} 正在编辑</span>
            </div>
            
            <div class="cropper-actions">
                <AppButton @click="changeScale(1)" :disabled="!canEdit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
                    </svg>
                    放大
                </AppButton>
                <AppButton @click="changeScale(-1)" :disabled="!canEdit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>
                    </svg>
                    缩小
                </AppButton>
                <AppButton @click="rotateLeft" :disabled="!canEdit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="1 4 1 10 8 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                    </svg>
                    左旋
                </AppButton>
                <AppButton @click="rotateRight" :disabled="!canEdit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                    </svg>
                    右旋
                </AppButton>
                <AppButton @click="refreshCrop" :disabled="!canEdit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 1-6.74 2.74L3 8"/><path d="M3 3v5h5"/>
                    </svg>
                    重置
                </AppButton>
                <AppButton @click="finish('blob')" :disabled="!canEdit">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                    查看
                </AppButton>
            </div>
            
            <div class="submit-section">
                <AppButton type="primary" block @click="onSubmit">
                    保存
                </AppButton>
            </div>
            
            <div class="preview-overlay" v-if="model" @click="model = false">
                <div class="preview-content">
                    <img :src="modelSrc" alt="预览">
                </div>
                <span class="preview-close">&times;</span>
            </div>
        </div>
    </AppModal>
</template>
<script setup>
import { PICTURE_EDIT_ACTION_ENUM, PICTURE_EDIT_MESSAGE_TYPE_ENUM } from '@/common/PictureEditEnum';
import PictureEditWebSocket from '@/common/PictureEditWebSocket';
import request from '@/common/request';
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum';
import { useUserLoginStore } from '@/stores/userLogin';
import { message } from 'ant-design-vue';
import { computed, onUnmounted, ref, watch, watchEffect } from 'vue';
import AppModal from '@/components/ui/AppModal.vue';
import AppButton from '@/components/ui/AppButton.vue';
const props = defineProps({
    picture: {
        type: Object,
        default: () => { },
        required: true
    },
    space: {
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
const loginUser = useUserLoginStore().loginUser;
const editUser = ref();
const canEdit = computed(() => {
    if(props.space?.spaceType && props.space?.spaceType === SPACE_TYPE_ENUM.TEAM){
        return loginUser.id === editUser.value?.id;
    }
    return true;
})
const canEnterEdit = computed(() => {
    return !editUser.value?.id;
})
const canExitEdit = computed(() => {
    return loginUser.id === editUser.value?.id;
})
const pictureId = ref('');
watch(() => props.picture, () => {
    pictureId.value = props.picture.id;
})
const cropperRef = ref();
let pictureEditWebSocket = null;
//初始化websocket连接
const initWebSocket = () => {
    if(!props.space?.spaceType || props.space?.spaceType !== SPACE_TYPE_ENUM.TEAM){
        //如果不是团队空间不发送连接
        return;
    }
    if (!pictureId.value || !visible.value) {
        return;
    }
    //防止之前没有释放连接
    if (pictureEditWebSocket) {
        pictureEditWebSocket.disConnect();
    }
    pictureEditWebSocket = new PictureEditWebSocket(props.picture.id)
    //绑定加入编辑页面事件
    pictureEditWebSocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.INFO, (msg) => {
        const editMessage = msg.message;
        editUser.value = msg.userVO || undefined;
        message.info(editMessage);
    })
    pictureEditWebSocket.connect();
    //绑定加入编辑事件
    pictureEditWebSocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.ENTER_EDIT, (msg) => {
        const editMessage = msg.message;
        editUser.value = msg.userVO || undefined;
        message.info(editMessage);
    })
    //绑定编辑动作事件
    pictureEditWebSocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION, (msg) => {
        const editAction = msg.editAction;
        const editMessage = msg.message;
        switch (editAction) {
            case PICTURE_EDIT_ACTION_ENUM.ZOOM_IN:
                //执行图片放大函数
                cropperRef.value?.changeScale(1);
                break;
            case PICTURE_EDIT_ACTION_ENUM.ZOOM_OUT:
                //执行图片缩小函数
                cropperRef.value?.changeScale(-1);
                break;
            case PICTURE_EDIT_ACTION_ENUM.ROTATE_LEFT:
                //执行图片左旋操作
                cropperRef.value?.rotateLeft();
                break;
            case PICTURE_EDIT_ACTION_ENUM.ROTATE_RIGHT:
                //执行图片右旋操作
                cropperRef.value?.rotateRight();
                break;
            case PICTURE_EDIT_ACTION_ENUM.PICTURE_RESET:
                //执行图片重置操作
                cropperRef.value?.refresh();
                break;
        }
    })
    //绑定退出编辑事件
    pictureEditWebSocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EXIT_EDIT, (msg) => {
        const editMessage = msg.message;
        message.info(editMessage);
        editUser.value = undefined;
    })
    //绑定发生错误事件
    pictureEditWebSocket.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.ERROR, (msg) => {
        const editMessage = msg.message;
        message.info(editMessage);
    })
}
watchEffect(() => {
    initWebSocket();
})
onUnmounted(() => {
    editUser.value = undefined;
    if (pictureEditWebSocket) {
        pictureEditWebSocket.disConnect();
    }
})
const visible = ref(false)
const openModal = () => {
    visible.value = true;
}
const closeModal = () => {
    editUser.value = undefined;
    if (pictureEditWebSocket) {
        //关闭websocket连接
        pictureEditWebSocket.disConnect();
    }
    visible.value = false;
}
const onSubmit = () => {
    cropperRef.value?.getCropBlob(blob => {
        // do something
        //将blob文件转化成标准的file文件
        const file = new File([blob], props.picture?.name + '.png', {
            type: blob.type,
            lastModified: Date.now(),
        })
        //执行上传文件
        uploadPicture({ file })
    })
}
const enterEdit = () => {
    //加入编辑
    if (pictureEditWebSocket) {
        pictureEditWebSocket.sendMessage({
            type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.ENTER_EDIT,
        })
    }
}
const closeEdit = () => {
    //退出编辑
    if (pictureEditWebSocket) {
        pictureEditWebSocket.sendMessage({
            type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.EXIT_EDIT,
        })
    }
}
const editAction = (type,action) => {
    if (pictureEditWebSocket) {
        pictureEditWebSocket.sendMessage({
            type,
            editAction: action,
        })
    }
}
//查看效果图函数
const model = ref(false);
const modelSrc = ref('');
const finish = (type) => {
    if (type === 'blob') {
        cropperRef.value?.getCropBlob((data) => {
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
    editAction(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,PICTURE_EDIT_ACTION_ENUM.PICTURE_RESET);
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
    if (num > 0) {
        editAction(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,PICTURE_EDIT_ACTION_ENUM.ZOOM_IN)
    } else {
        editAction(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,PICTURE_EDIT_ACTION_ENUM.ZOOM_OUT)
    }
    cropperRef.value?.changeScale(num);
}
const rotateLeft = () => {
    editAction(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,PICTURE_EDIT_ACTION_ENUM.ROTATE_LEFT)
    cropperRef.value?.rotateLeft();
}
const rotateRight = () => {
    editAction(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,PICTURE_EDIT_ACTION_ENUM.ROTATE_RIGHT)
    cropperRef.value?.rotateRight();
}
</script>

<style scoped>
#imageCropper {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.cropper-container {
    border-radius: var(--radius-lg);
    overflow: hidden;
    background: var(--bg-tertiary);
}

.cropper-container :deep(.vue-cropper) {
    min-height: 400px;
}

.team-edit-section {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
}

.editing-tip {
    color: var(--accent-primary);
    font-size: 14px;
}

.cropper-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 8px;
}

.cropper-actions :deep(.app-button) {
    display: flex;
    align-items: center;
    gap: 6px;
}

.submit-section {
    max-width: 300px;
    margin: 0 auto;
    width: 100%;
}

.preview-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 10000;
    cursor: pointer;
}

.preview-content {
    max-width: 90%;
    max-height: 90%;
}

.preview-content img {
    max-width: 100%;
    max-height: 80vh;
    object-fit: contain;
    border-radius: var(--radius-md);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
}

.preview-close {
    position: absolute;
    top: 30px;
    right: 50px;
    color: white;
    font-size: 48px;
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

.preview-close:hover {
    background: rgba(255, 255, 255, 0.4);
    transform: scale(1.1);
}
</style>