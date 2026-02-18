<template>
    <div id="analyzeCategory">
        <a-card title="图片分类分析">
            <v-chart :option="options" style="height: 320px; max-height: 100%;" :loading="loading"></v-chart>
        </a-card>
    </div>
</template>

<script setup>
import VChart from "vue-echarts";
import "echarts";
import { computed, onMounted, ref, watchEffect } from "vue";
import request from "@/common/request";
import { message } from "ant-design-vue";
const loading = ref(false);
const props = defineProps({
    queryAll: {
        type: Boolean,
        default: false,
        required: false,
    },
    queryPublic: {
        type: Boolean,
        default: false,
        required: false,
    },
    spaceId: {
        type: String,
        default: '',
        required: false,
    }
})
const dataList = ref([]);
const fetchData = async () => {
    loading.value = true;
    const res = await request.post('/api/analyze/category', {
        spaceId: props.spaceId,
        queryAll: props.queryAll,
        queryPublic: props.queryPublic,
    });
    try {
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('图片分类统计失败: ' + res?.message);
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
    const categories = dataList.value.map((item) => item.category)
    const countData = dataList.value.map((item) => item.count)
    const sizeData = dataList.value.map((item) => (item.totalSize / (1024 * 1024)).toFixed(2)) // 转为 MB

    return {
        tooltip: { trigger: 'axis' },
        legend: { data: ['图片数量', '图片总大小'], top: 'bottom' },
        xAxis: { type: 'category', data: categories },
        yAxis: [
            {
                type: 'value',
                name: '图片数量',
                axisLine: { show: true, lineStyle: { color: '#5470C6' } }, // 左轴颜色
            },
            {
                type: 'value',
                name: '图片总大小 (MB)',
                position: 'right',
                axisLine: { show: true, lineStyle: { color: '#91CC75' } }, // 右轴颜色
                splitLine: {
                    lineStyle: {
                        color: '#91CC75', // 调整网格线颜色
                        type: 'dashed', // 线条样式：可选 'solid', 'dashed', 'dotted'
                    },
                },
            },
        ],
        series: [
            { name: '图片数量', type: 'bar', data: countData, yAxisIndex: 0 },
            { name: '图片总大小', type: 'bar', data: sizeData, yAxisIndex: 1 },
        ],
    }
})

</script>

<style scoped></style>