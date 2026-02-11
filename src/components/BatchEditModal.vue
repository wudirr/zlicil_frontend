<template>
    <div id="batchEditModal">
        <a-modal title="批量修改(仅对当前页面生效)" :open="visible" @cancel="closeModal" :footer="false">
            <!-- 表单区域 -->
            <div class="form-section">
                <div class="section-card">
                    <div class="card-header">
                        <div class="header-left">
                            <h3 class="card-title">
                                <span class="icon">✏️</span>
                                图片信息
                            </h3>
                            <p class="card-desc">完善图片信息，便于管理和检索</p>
                        </div>
                    </div>
                    <div class="card-body">
                        <a-form :model="formData" name="pictureForm" autocomplete="off" layout="vertical"
                            @finish="onSubmit(formData)" @finishFailed="onFinishFailed">
                            <a-form-item label="名称" name="name" class="form-item-custom">
                                <a-input v-model:value="formData.name" placeholder="名称{序号}  比如name{序号} -> name{1}....name{2}" size="large"
                                    class="custom-input" />
                            </a-form-item>

                            <a-form-item label="简述" name="introduction" class="form-item-custom"
                               >
                                <a-textarea v-model:value="formData.introduction" placeholder="描述这张图片的内容、风格或创作灵感..."
                                    size="large" :auto-size="{ minRows: 2, maxRows: 4 }" class="custom-textarea" />
                            </a-form-item>

                            <a-form-item label="分类" name="category" class="form-item-custom"
                            >
                                <a-auto-complete v-model:value="formData.category" :options="categoryOptions"
                                    placeholder="选择或输入分类，如：风景、人物、抽象..." :backfill="true" :allowClear="true" size="large"
                                    class="custom-input" />
                            </a-form-item>
                            <a-form-item label="标签" name="tags" class="form-item-custom"
                            >
                                <a-select mode="tags" v-model:value="formData.tags" placeholder="添加标签，用回车分隔"
                                    :options="tagOptions" size="large" class="custom-select"
                                    :max-tag-count="maxTagCount">
                                </a-select>
                            </a-form-item>

                            <a-form-item class="submit-item">
                                <a-button type="primary" html-type="submit" size="large" block class="submit-btn">
                                    <span class="btn-icon">✨</span>
                                    保存并提交
                                </a-button>
                            </a-form-item>
                        </a-form>
                    </div>
                </div>
            </div>
        </a-modal>
    </div>
</template>

<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { onMounted, ref } from 'vue';
const visible = ref(false);
const categoryOptions = ref([]);
const tagOptions = ref([]);
const openModal = () => {
    visible.value = true;
}
const closeModal = () => {
    visible.value = false;
}
const props = defineProps({
    onSubmit: {
        type: Function,
        default : () => {},
        required: true
    },
    formData: {
        type: Object,
        default: () => ({}),
        required: true,
    }
})
onMounted(async () => {
    const res = await request.get('/api/picture/get/recommend')
    if (res.code === 200) {
        const categories = res.data.categories;
        const tags = res.data.tags;
        categories.forEach((category) => {
            categoryOptions.value.push({
                value: category
            })
        })
        tags.forEach((tag) => {
            tagOptions.value.push({
                value: tag
            })
        })
    } else {
        message.error('获取分类数据失败');
    }
})
defineExpose({
    openModal,
    closeModal,
})
</script>

<style scoped>
/* 表单区域 */
.form-section {
    animation: fadeInUp 0.6s ease-out;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
/* 表单样式 */
.form-item-custom {
    margin-bottom: 16px;
}

/* 标签输入框后的间距 - 精确48px */
.form-item-custom:nth-last-child(2) {
    margin-bottom: 48px;
}

.form-item-custom :deep(.ant-form-item-label) {
    padding-bottom: 8px;
}

.form-item-custom :deep(.ant-form-item-label > label) {
    font-size: 15px;
    font-weight: 500;
    color: #34495e;
}

/* 输入框样式 */
.custom-input :deep(.ant-input),
.custom-textarea :deep(.ant-input) {
    border-radius: 8px;
    border: 2px solid #e1e8ed;
    transition: all 0.3s ease;
    font-size: 15px;
}

.custom-input :deep(.ant-input):hover,
.custom-textarea :deep(.ant-input):hover {
    border-color: #4a5568;
}

.custom-input :deep(.ant-input):focus,
.custom-input :deep(.ant-input-focused),
.custom-textarea :deep(.ant-input):focus,
.custom-textarea :deep(.ant-input-focused) {
    border-color: #2d3748;
    box-shadow: 0 0 0 3px rgba(45, 55, 72, 0.1);
}

/* 选择框样式 */
.custom-select :deep(.ant-select-selector) {
    border-radius: 8px;
    border: 2px solid #e1e8ed;
    transition: all 0.3s ease;
}

.custom-select :deep(.ant-select-selector):hover {
    border-color: #4a5568;
}

.custom-select :deep(.ant-select-focused .ant-select-selector) {
    border-color: #2d3748;
    box-shadow: 0 0 0 3px rgba(45, 55, 72, 0.1);
}

/* 提交按钮 */
.submit-item {
    margin-top: 0;
    margin-bottom: 0;
    flex-shrink: 0;
}

.submit-btn {
    height: 44px;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 600;
    background: #2d3748;
    border: none;
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(45, 55, 72, 0.2);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.submit-btn:hover {
    background: #1a202c;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(45, 55, 72, 0.3);
}

.submit-btn:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(45, 55, 72, 0.2);
}

.btn-icon {
    font-size: 18px;
}
</style>