<template>
    <div id="analyzeTag" v-if="loginUser.userRole === roleEnum.IS_ADMIN">
        <a-card title="空间排行">
            <v-chart :option="options" style="height: 320px; max-height: 100%;" :loading="loading"></v-chart>
            <template #extra>
                <a-select v-model:value="topN" :size="size" style="width: 200px" :options="topNOptions"></a-select>
            </template>
        </a-card>
    </div>
</template>

<script setup>
import { message } from 'ant-design-vue';
import { computed, onMounted, ref, watchEffect } from 'vue';
import VChart from 'vue-echarts'
import 'echarts'
import 'echarts-wordcloud'
import request from '@/common/request';
import { formatSize } from '@/common/formatUtil';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';
const loading = ref(false);
const dataList = ref([]);
const topN = ref(10);
const topNOptions = ref([
    { label: 'Top 3', value: 3 },
    { label: 'Top 5', value: 5 },
    { label: 'Top 10', value: 10 },
])
const loginUser = useUserLoginStore().loginUser;
const fetchData = async () => {
    loading.value = true;
    const res = await request.post('/api/analyze/space/topN', {
        topN: topN.value,
    });
    try {
        if (res?.code === 200) {
            dataList.value = res.data.spaceList;
        } else {
            message.error('用户上传统计失败: ' + res?.message);
        }
    } finally {
        loading.value = false;
    }
}
onMounted(() => {
    fetchData();
})
watchEffect(() => {
    fetchData();
})
const options = computed(() => {
    const spaceNames = dataList.value.map((item) => item.name)
    const usageData = dataList.value.map((item) => (item.totalSize / (1024 * 1024)).toFixed(2))
    return {
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            data: spaceNames,
        },
        yAxis: {
            type: 'value',
            name: '空间使用量 (MB)',
        },
        series: [
            {
                name: '空间使用量 (MB)',
                type: 'bar',
                data: usageData,
                itemStyle: {
                    color: '#5470C6', // 自定义柱状图颜色
                },
            },
        ],
    }
})

</script>

<style scoped></style>