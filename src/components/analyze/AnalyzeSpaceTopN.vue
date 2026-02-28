<template>
    <div id="analyzeSpaceTopN" class="analyze-card" v-if="loginUser.userRole === roleEnum.IS_ADMIN">
        <div class="card-header">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 20V10"/>
                <path d="M12 20V4"/>
                <path d="M6 20v-6"/>
            </svg>
            <h3 class="card-title">空间排行</h3>
            <div class="header-select">
                <select v-model="topN" class="custom-select" @change="fetchData">
                    <option v-for="opt in topNOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                    </option>
                </select>
            </div>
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
import { message } from 'ant-design-vue';
import { computed, onMounted, ref, watchEffect } from 'vue';
import VChart from 'vue-echarts';
import 'echarts';
import request from '@/common/request';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';

const loading = ref(false);
const dataList = ref([]);
const topN = ref(10);

const topNOptions = ref([
    { label: 'Top 3', value: 3 },
    { label: 'Top 5', value: 5 },
    { label: 'Top 10', value: 10 },
]);

const loginUser = useUserLoginStore().loginUser;

const fetchData = async () => {
    loading.value = true;
    try {
        const res = await request.post('/api/analyze/space/topN', {
            topN: topN.value,
        });
        if (res?.code === 200) {
            dataList.value = res.data.spaceList;
        } else {
            message.error('空间排行获取失败: ' + res?.message);
        }
    } catch (error) {
        console.error('Failed to fetch space topN data:', error);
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
    const spaceNames = dataList.value.map((item) => item.name);
    const usageData = dataList.value.map((item) => (item.totalSize / (1024 * 1024)).toFixed(2));

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'];

    return {
        tooltip: { 
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e5e7eb',
            textStyle: { color: '#1f2937' }
        },
        grid: { left: '3%', right: '4%', bottom: '3%', top: '5%', containLabel: true },
        xAxis: {
            type: 'category',
            data: spaceNames,
            axisLine: { lineStyle: { color: '#e5e7eb' } },
            axisLabel: { 
                color: '#6b7280',
                rotate: spaceNames.length > 5 ? 30 : 0,
                fontSize: 11
            }
        },
        yAxis: {
            type: 'value',
            name: '使用量(MB)',
            nameTextStyle: { color: '#6b7280', fontSize: 11 },
            axisLine: { lineStyle: { color: '#3b82f6' } },
            axisLabel: { color: '#6b7280' },
            splitLine: { lineStyle: { color: '#f3f4f6' } }
        },
        series: [
            {
                name: '空间使用量',
                type: 'bar',
                data: usageData.map((val, idx) => ({
                    value: val,
                    itemStyle: { color: colors[idx % colors.length] }
                })),
                barWidth: '60%',
                itemStyle: {
                    borderRadius: [4, 4, 0, 0]
                },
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
    flex-wrap: wrap;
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
    flex: 1;
}

.header-select {
    margin-left: auto;
}

.custom-select {
    padding: 6px 28px 6px 12px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    color: var(--text-primary);
    font-size: 13px;
    cursor: pointer;
    outline: none;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 8px center;
}

.custom-select:hover {
    border-color: var(--text-tertiary);
}

.custom-select:focus {
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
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
