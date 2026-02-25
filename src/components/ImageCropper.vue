<template>
    <a-modal :open="visible" @cancel="closeModal" :footer="false" title="裁剪图片" :centered="true">
        <div id="imageCropper" style="max-width: 512px;">
            <div class="cut">
                <!-- 图片裁剪组件 -->
                <vue-cropper ref="cropperRef" :img='props.picture.url' style="min-height: 400px;" :output-size="1"
                    output-type="png" :info="true" :full="false" :can-move="true" :can-move-box="true"
                    :fixed-box="false" :auto-crop="true" :center-box="true"></vue-cropper>
            </div>
            <!-- 团队编辑按钮 -->
            <div style="margin-top: 10px; text-align: center;" v-if="props.space?.spaceType && props.space?.spaceType === SPACE_TYPE_ENUM.TEAM">
                <a-space>
                    <a-button type="primary" v-if="canEnterEdit" @click="enterEdit">加入编辑</a-button>
                    <a-button type="primary" v-if="canExitEdit" @click="closeEdit">退出编辑</a-button>
                    <a-button type="primary" v-if="editUser?.id" disabled>{{ editUser.userName }}正在编辑</a-button>
                </a-space>

            </div>
            <!-- 裁剪按钮 -->
            <div class="test-button" style="margin-top: 15px; text-align: center;">
                <a-space>
                    <a-button type="primary" ghost @click="changeScale(1)" :disabled="!canEdit">放大</a-button>
                    <a-button type="primary" ghost @click="changeScale(-1)" :disabled="!canEdit">缩小</a-button>
                    <a-button type="primary" ghost @click="rotateLeft" :disabled="!canEdit">左旋</a-button>
                    <a-button type="primary" ghost @click="rotateRight" :disabled="!canEdit">右旋</a-button>
                    <a-button type="primary" ghost button @click="refreshCrop" :disabled="!canEdit">重置</a-button>
                    <a-button type="primary" ghost @click="finish('blob')" :disabled="!canEdit">查看</a-button>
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
import { PICTURE_EDIT_ACTION_ENUM, PICTURE_EDIT_MESSAGE_TYPE_ENUM } from '@/common/PictureEditEnum';
import PictureEditWebSocket from '@/common/PictureEditWebSocket';
import request from '@/common/request';
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum';
import { useUserLoginStore } from '@/stores/userLogin';
import { message } from 'ant-design-vue';
import { computed, onUnmounted, ref, watch, watchEffect } from 'vue';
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