<template>
    <div id="analyzeCategory" class="analyze-card">
        <div class="card-header">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
            <h3 class="card-title">图片分类分析</h3>
        </div>
        
        <div class="card-content">
            <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-bar" v-for="n in 5" :key="n"></div>
            </div>
            <v-chart v-else :option="options" style="height: 280px; max-height: 100%;"></v-chart>
        </div>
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
    },
    queryPublic: {
        type: Boolean,
        default: false,
    },
    spaceId: {
        type: String,
        default: '',
    }
});

const dataList = ref([]);

const fetchData = async () => {
    loading.value = true;
    try {
        const res = await request.post('/api/analyze/category', {
            spaceId: props.spaceId,
            queryAll: props.queryAll,
            queryPublic: props.queryPublic,
        });
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('图片分类统计失败: ' + res?.message);
        }
    } catch (error) {
        console.error('Failed to fetch category data:', error);
    } finally {
        loading.value = false;
    }
};

onMounted(() => {
    fetchData();
});

watchEffect(() => {
    fetchData();
});

const options = computed(() => {
    const categories = dataList.value.map((item) => item.category);
    const countData = dataList.value.map((item) => item.count);
    const sizeData = dataList.value.map((item) => (item.totalSize / (1024 * 1024)).toFixed(2));

    return {
        tooltip: { 
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e5e7eb',
            textStyle: { color: '#1f2937' }
        },
        legend: { 
            data: ['图片数量', '图片总大小'], 
            bottom: 0,
            textStyle: { color: '#6b7280' }
        },
        grid: { left: '3%', right: '4%', bottom: '15%', top: '5%', containLabel: true },
        xAxis: { 
            type: 'category', 
            data: categories,
            axisLine: { lineStyle: { color: '#e5e7eb' } },
            axisLabel: { color: '#6b7280' }
        },
        yAxis: [
            {
                type: 'value',
                name: '图片数量',
                axisLine: { show: true, lineStyle: { color: '#3b82f6' } },
                axisLabel: { color: '#6b7280' },
                splitLine: { lineStyle: { color: '#f3f4f6' } }
            },
            {
                type: 'value',
                name: '大小(MB)',
                position: 'right',
                axisLine: { show: true, lineStyle: { color: '#10b981' } },
                axisLabel: { color: '#6b7280' },
                splitLine: { show: false },
            },
        ],
        series: [
            { 
                name: '图片数量', 
                type: 'bar', 
                data: countData, 
                yAxisIndex: 0,
                itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] }
            },
            { 
                name: '图片总大小', 
                type: 'bar', 
                data: sizeData, 
                yAxisIndex: 1,
                itemStyle: { color: '#10b981', borderRadius: [4, 4, 0, 0] }
            },
        ],
    };
});
</script>

<style scoped>
.analyze-card {
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
    padding: 20px;
    height: 100%;
}

.card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
}

.card-icon {
    width: 22px;
    height: 22px;
    color: var(--accent-primary);
    flex-shrink: 0;
}

.card-title {
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
}

.card-content {
    min-height: 280px;
}

.loading-skeleton {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px 0;
}

.skeleton-bar {
    height: 32px;
    background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: var(--radius-sm);
}

@keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}
</style>
