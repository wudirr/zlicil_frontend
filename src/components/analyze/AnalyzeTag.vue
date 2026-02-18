<template>
    <div id="analyzeTag">
        <a-card title="标签词云图">
            <v-chart :option="options" style="height: 320px; max-height: 100%;" :loading="loading"></v-chart>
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
    const res = await request.post('/api/analyze/tag', {
        spaceId: props.spaceId,
        queryAll: props.queryAll,
        queryPublic: props.queryPublic,
    });
    try {
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('图片标签统计失败: ' + res?.message);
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
    const tagData = dataList.value.map((item) => ({
        name: item.tag,
        value: item.count,
    }))

    return {
        tooltip: {
            trigger: 'item',
            formatter: (params) => `${params.name}: ${params.value} 次`,
        },
        series: [
            {
                type: 'wordCloud',
                gridSize: 10,
                sizeRange: [12, 50], // 字体大小范围
                rotationRange: [-90, 90],
                shape: 'circle',
                textStyle: {
                    color: () =>
                        `rgb(${Math.round(Math.random() * 255)}, ${Math.round(
                            Math.random() * 255,
                        )}, ${Math.round(Math.random() * 255)})`, // 随机颜色
                },
                data: tagData,
            },
        ],
    }
})

</script>

<style scoped></style>