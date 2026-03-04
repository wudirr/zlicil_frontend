<template>
    <div id="batchAddPicturePage">
        <h1 class="page-title">批量抓取图片</h1>
        <div class="form-container">
            <a-form :model="batchParams" name="pictureForm" autocomplete="off" layout="vertical" @finish="onSubmit"
                @finishFailed="onFinishFailed">
                <a-form-item label="图片类型" name="searchType">
                    <AppInput v-model="batchParams.searchType" placeholder="填写抓取图片的类型（如：风景、人物）" size="large" />
                </a-form-item>
                <a-form-item label="图片名称" name="prefixName">
                    <AppInput v-model="batchParams.prefixName" placeholder="请为您的图片起一个独特的名称" size="large" />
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
                    <AppButton type="primary" size="large" block :loading="loading" @click="onSubmit">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z"/>
                        </svg>
                        保存并提交
                    </AppButton>
                </a-form-item>
            </a-form>
        </div>
    </div>
</template>

<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AppInput from '@/components/ui/AppInput.vue';
import AppButton from '@/components/ui/AppButton.vue';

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
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 24px;
}

.page-title {
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: 600;
    color: var(--text-primary);
    text-align: center;
    margin-bottom: 32px;
}

.form-container {
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
    padding: 32px;
    border: 1px solid var(--border-color);
    box-shadow: var(--shadow-md);
}

.form-container :deep(.ant-form-item-label > label) {
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    color: var(--text-secondary);
}

.form-container :deep(.ant-input-number) {
    background: var(--bg-tertiary);
    border-color: var(--border-color);
    border-radius: var(--radius-sm);
    height: 42px;
    width: 100%;
}

.form-container :deep(.ant-input-number-input) {
    height: 40px;
    color: var(--text-primary);
}

.form-container :deep(.ant-input-number-input::placeholder) {
    color: var(--text-tertiary);
}

.form-container :deep(.ant-input-number:focus),
.form-container :deep(.ant-input-number-focused) {
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
}

.submit-item {
    margin-top: 24px;
    margin-bottom: 0;
}

.submit-item :deep(.app-button) {
    height: 48px;
    font-size: 16px;
}
</style>
