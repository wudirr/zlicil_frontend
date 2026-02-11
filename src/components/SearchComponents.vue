<template>
    <div id="searchComponents">
        <div class="search_form" style="margin-top: 20px;">
            <a-form :model="searchParams" name="formData" layout="inline">
                <a-space :wrap="true">
                    <a-form-item label="关键词" name="searchText">
                        <a-input v-model:value="searchParams.searchText" placeholder="请输入关键词" style="max-width: 240px"
                            @press-enter="doSearch" allow-clear/>
                    </a-form-item>
                    <a-form-item label="名称" name="name">
                        <a-input v-model:value="searchParams.name" placeholder="请输入名称" style="max-width: 240px"
                            @press-enter="doSearch" allow-clear/>
                    </a-form-item>
                    <a-form-item label="分类" name="category">
                        <a-auto-complete v-model:value="searchParams.category" :options="categoryOptions"
                            style="min-width: 180px;" placeholder="选择或输入分类，如：风景、人物、抽象..." :backfill="true"
                            :allowClear="true" size="large" />
                    </a-form-item>
                    <a-form-item label="标签" name="tags">
                        <a-select mode="tags" v-model:value="searchParams.tags" placeholder="添加标签，用回车分隔"
                            :options="tagOptions" size="large" :max-tag-count="5" style="min-width: 180px;">
                        </a-select>
                    </a-form-item>
                    <a-form-item label="宽度" name="picWidth">
                        <a-input-number v-model:value="searchParams.picWidth" placeholder="请输入宽度"
                            style="max-width: 240px" @press-enter="doSearch" :min="1" />
                    </a-form-item>
                    <a-form-item label="高度" name="picHeight">
                        <a-input-number v-model:value="searchParams.picHeight" placeholder="请输入高度"
                            style="max-width: 240px" @press-enter="doSearch" :min="1" />
                    </a-form-item>
                    <a-form-item label="编辑时间" name="editTime">
                        <a-range-picker :presets="rangePresets" @change="onRangeChange" :locale="locale"
                            v-model:value="editTimeRange" />
                    </a-form-item>
                    <a-form-item>
                        <a-button type="primary" @click="doSearch(searchParams)">搜索</a-button>
                    </a-form-item>
                    <a-form-item>
                        <a-button type="primary" ghost @click="doClear">重置</a-button>
                    </a-form-item>
                </a-space>
            </a-form>
        </div>
    </div>
</template>

<script setup>
import request from '@/common/request';
import { onMounted, ref } from 'vue';
import dayjs from 'dayjs';
import locale from 'ant-design-vue/es/date-picker/locale/zh_CN';
import 'vue3-colorpicker/style.css';
const props = defineProps({
    searchParams: {
        type: Object,
        required: true,
        default: () => ({})
    },
    doSearch: {
        type: Function,
        required: true,
        default: () => { }
    },
    doReset: {
        type: Function,
        required: true,
        default: () => { }
    }
})
const editTimeRange = ref([]);
const categoryOptions = ref([]);
const tagOptions = ref([]);
const getRecommendCategoryAndTag = async () => {
    const res = await request.get('/api/picture/get/recommend')
    if (res.code === 200) {
        const categories = res.data.categories;
        const tags = res.data.tags;
        categories.forEach((category) => {
            categoryOptions.value.push({
                label: category,
                value: category
            })
        })
        tags.forEach((tag) => {
            tagOptions.value.push({
                label: tag,
                value: tag
            })
        })
    } else {
        message.error('获取分类数据失败');
    }
}
const onRangeChange = () => {
    //将日期赋值给searchParams
    if (!editTimeRange.value || editTimeRange.value.length < 2) {
        props.searchParams.startEditTime = undefined;
        props.searchParams.endEditTime = undefined;
        return;
    }
    props.searchParams.startEditTime = editTimeRange.value[0]?.startOf('day').format('YYYY-MM-DD HH:mm:ss');
    props.searchParams.endEditTime = editTimeRange.value[1]?.endOf('day').format('YYYY-MM-DD HH:mm:ss');
}
const doClear = () => {
    editTimeRange.value = [];
    props.doReset();
}
const rangePresets = ref([
    {
        label: '前一周',
        value: [dayjs().add(-7, 'd'), dayjs()],
    },
    {
        label: '前两周',
        value: [dayjs().add(-14, 'd'), dayjs()],
    },
    {
        label: '前一个月',
        value: [dayjs().add(-30, 'd'), dayjs()],
    },
    {
        label: '前三个月',
        value: [dayjs().add(-90, 'd'), dayjs()],
    },
]);
onMounted(() => {
    getRecommendCategoryAndTag();
})
</script>

<style scoped></style>