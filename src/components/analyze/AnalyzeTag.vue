<template>
    <div id="analyzeTag" class="analyze-card">
        <div class="card-header">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                <line x1="7" y1="7" x2="7.01" y2="7"/>
            </svg>
            <h3 class="card-title">标签词云图</h3>
        </div>
        
        <div class="card-content">
            <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-cloud" v-for="n in 8" :key="n"></div>
            </div>
            <v-chart v-else :option="options" style="height: 280px; max-height: 100%;"></v-chart>
        </div>
    </div>
</template>

<script setup>
import { message } from 'ant-design-vue';
import { computed, onMounted, ref, watchEffect } from 'vue';
import VChart from 'vue-echarts';
import 'echarts';
import 'echarts-wordcloud';
import request from '@/common/request';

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
        const res = await request.post('/api/analyze/tag', {
            spaceId: props.spaceId,
            queryAll: props.queryAll,
            queryPublic: props.queryPublic,
        });
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('图片标签统计失败: ' + res?.message);
        }
    } catch (error) {
        console.error('Failed to fetch tag data:', error);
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
    const tagData = dataList.value.map((item) => ({
        name: item.tag,
        value: item.count,
    }));

    const colorPalette = [
        '#3b82f6', '#10b981', '#f59e0b', '#ef4444', 
        '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
    ];

    return {
        tooltip: {
            trigger: 'item',
            formatter: (params) => `${params.name}: ${params.value} 次`,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e5e7eb',
            textStyle: { color: '#1f2937' }
        },
        series: [
            {
                type: 'wordCloud',
                gridSize: 12,
                sizeRange: [14, 48],
                rotationRange: [-45, 45],
                shape: 'circle',
                textStyle: {
                    color: (params) => colorPalette[params.dataIndex % colorPalette.length],
                },
                data: tagData,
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
    flex-wrap: wrap;
    gap: 12px;
    padding: 20px;
    justify-content: center;
    align-items: center;
}

.skeleton-cloud {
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
