<template>
    <div id="shareModal">
        <a-modal title="分享图片" :open="visible" :footer="false" @cancel="closeModal" :centered="true">
            <div style="margin-top: 10px;"></div>
            <div v-if="props.pictureUrl">
                复制分享链接:
                <a-typography-paragraph copyable>{{ props.pictureUrl }}</a-typography-paragraph>
                手机扫码查看:
                <a-qrcode :value="props.pictureUrl" type="canvas" />
            </div>
        </a-modal>
    </div>
</template>

<script setup>
import { ref } from 'vue';
const props = defineProps({
    pictureUrl: {
        type: String,
        default: '',
        required: true
    }
})
const visible = ref(false)
const openModal = () => {
    visible.value = true;
}
const closeModal = () => {
    visible.value = false;
}
defineExpose({
    openModal,
})
</script>

<style scoped></style>