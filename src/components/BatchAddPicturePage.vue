<template>
    <div id="batchAddPicturePage">
        <h1>批量抓取图片</h1>
        <div style="margin-top: 20px;"></div>
        <a-form :model="formData" name="pictureForm" autocomplete="off" layout="vertical" @finish="onSubmit"
            @finishFailed="onFinishFailed">
            <a-form-item label="图片类型" name="prefixName">
                <a-input v-model:value="batchParams.searchType" placeholder="填写抓取图片的类型" size="large"
                    class="custom-input" />
            </a-form-item>
            <a-form-item label="图片名称" name="prefixName">
                <a-input v-model:value="batchParams.prefixName" placeholder="请为您的图片起一个独特的名称" size="large"
                    class="custom-input" />
            </a-form-item>
            <a-form-item label="抓取数量" name="count">
                <a-input-number v-model:value="batchParams.count" placeholder="请填写抓取的数量" size="large" :min="1" :max="35"
                    style="width: 100%;" />
            </a-form-item>
            <a-form-item label="起始页" name="offset">
                <a-input-number v-model:value="batchParams.offset" placeholder="请填写开始抓取的页数(每页35条数据)" size="large"
                    :min="1" :max="5" style="width: 100%" />
            </a-form-item>
            <a-form-item class="submit-item">
                <a-button type="primary" html-type="submit" size="large" block class="submit-btn" :loading="loading"
                    @click="onSubmit">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z"/>
                    </svg>
                    保存并提交
                </a-button>
            </a-form-item>
        </a-form>
    </div>
</template>

<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
const loading = ref(false);
const batchParams = ref({
    "count": '',
    "offset": '',
    "prefixName": "",
    "searchType": ""
})
const router = useRouter();
const onSubmit = async () => {
    try {
        loading.value = true;
        const res = await request.post('/api/picture/upload/batch', batchParams.value);
        if (res?.code === 200) {
            message.success('抓取成功');
            loading.value = false;
            router.push('/')
        } else {
            message.error(`抓取失败:${res?.message}`)
            loading.value = false;
        }
    } catch (e) {
        message.error('抓取失败');
        loading.value = false;
    }
}
</script>

<style scoped>
#batchAddPicturePage {
    max-width: 1080px;
    margin: 0 auto;
}
</style>