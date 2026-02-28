<template>
    <div id="analyzePictureSize" class="analyze-card">
        <div class="card-header">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
            </svg>
            <h3 class="card-title">图片大小分布</h3>
        </div>
        
        <div class="card-content">
            <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-circle"></div>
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
        const res = await request.post('/api/analyze/picture/size', {
            spaceId: props.spaceId,
            queryAll: props.queryAll,
            queryPublic: props.queryPublic,
        });
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('图片大小统计失败: ' + res?.message);
        }
    } catch (error) {
        console.error('Failed to fetch picture size data:', error);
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
    const pieData = dataList.value.map((item) => ({
        name: item.sizeRange,
        value: item.count,
    }));

    const colorPalette = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    return {
        tooltip: {
            trigger: 'item',
            formatter: '{b}: {c} ({d}%)',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e5e7eb',
            textStyle: { color: '#1f2937' }
        },
        legend: {
            top: 'bottom',
            textStyle: { color: '#6b7280' }
        },
        series: [
            {
                name: '图片大小',
                type: 'pie',
                radius: ['40%', '70%'],
                center: ['50%', '45%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 6,
                    borderColor: 'var(--bg-secondary)',
                    borderWidth: 2
                },
                label: {
                    show: true,
                    formatter: '{b}',
                    color: '#6b7280'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: 14,
                        fontWeight: 'bold'
                    },
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.3)'
                    }
                },
                data: pieData,
                color: colorPalette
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
    justify-content: center;
    align-items: center;
    height: 280px;
}

.skeleton-circle {
    width: 180px;
    height: 180px;
    border-radius: 50%;
    background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}
</style>
