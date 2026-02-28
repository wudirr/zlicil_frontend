<template>
    <div id="analyzeUserUploadPicture" class="analyze-card" v-if="userInfo.userRole === roleEnum.IS_ADMIN">
        <div class="card-header">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
            </svg>
            <h3 class="card-title">用户上传行为分析</h3>
        </div>
        
        <div class="card-toolbar">
            <div class="segment-group">
                <button 
                    v-for="item in timeDimensionOptions" 
                    :key="item"
                    class="segment-btn"
                    :class="{ 'segment-btn--active': timeDimension === item }"
                    @click="timeDimension = item"
                >
                    {{ item }}
                </button>
            </div>
            <div class="search-box">
                <input 
                    type="text" 
                    class="search-input" 
                    placeholder="请输入用户ID"
                    @keydown.enter="handleSearch"
                    v-model="searchValue"
                />
                <button class="search-btn" @click="handleSearch">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8"/>
                        <path d="M21 21l-4.35-4.35"/>
                    </svg>
                </button>
            </div>
        </div>
        
        <div class="card-content">
            <div v-if="loading" class="loading-skeleton">
                <div class="skeleton-line" v-for="n in 7" :key="n"></div>
            </div>
            <v-chart v-else :option="options" style="height: 240px; max-height: 100%;"></v-chart>
        </div>
    </div>
</template>

<script setup>
import { message } from 'ant-design-vue';
import { computed, onMounted, reactive, ref, watchEffect } from 'vue';
import VChart from 'vue-echarts';
import 'echarts';
import request from '@/common/request';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';

const timeDimensionOptions = reactive(['日', '周', '月']);
const timeDimension = ref(timeDimensionOptions[0]);
const searchValue = ref('');

const dateFormatMap = {
    '日': 'day',
    '周': 'week',
    '月': 'month',
};

const userStore = useUserLoginStore();
const userInfo = computed(() => userStore.loginUser);
const loading = ref(false);
const userId = ref('');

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

const handleSearch = () => {
    const value = searchValue.value;
    if (value && !/^\d+$/.test(value)) {
        message.error('请输入有效的用户ID');
        return;
    }
    userId.value = value;
};

const dataList = ref([]);

const fetchData = async () => {
    loading.value = true;
    try {
        const res = await request.post('/api/analyze/user/upload', {
            spaceId: props.spaceId,
            queryAll: props.queryAll,
            queryPublic: props.queryPublic,
            timeDimension: dateFormatMap[timeDimension.value],
            userId: userId.value,
        });
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('用户上传统计失败: ' + res?.message);
        }
    } catch (error) {
        console.error('Failed to fetch user upload data:', error);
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
    const periods = dataList.value.map((item) => item.period);
    const counts = dataList.value.map((item) => item.count);

    return {
        tooltip: { 
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#e5e7eb',
            textStyle: { color: '#1f2937' }
        },
        grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
        xAxis: { 
            type: 'category', 
            data: periods, 
            name: '时间区间',
            axisLine: { lineStyle: { color: '#e5e7eb' } },
            axisLabel: { color: '#6b7280' }
        },
        yAxis: { 
            type: 'value', 
            name: '上传数量',
            axisLine: { lineStyle: { color: '#3b82f6' } },
            axisLabel: { color: '#6b7280' },
            splitLine: { lineStyle: { color: '#f3f4f6' } }
        },
        series: [
            {
                name: '上传数量',
                type: 'line',
                data: counts,
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                lineStyle: { color: '#3b82f6', width: 3 },
                itemStyle: { color: '#3b82f6' },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
                            { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
                        ]
                    }
                },
                emphasis: {
                    focus: 'series',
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

.card-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
}

.segment-group {
    display: flex;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    padding: 3px;
}

.segment-btn {
    padding: 6px 16px;
    border: none;
    background: transparent;
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    border-radius: var(--radius-sm);
    transition: all 0.2s ease;
}

.segment-btn:hover {
    color: var(--text-primary);
}

.segment-btn--active {
    background: var(--bg-secondary);
    color: var(--accent-primary);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.search-box {
    display: flex;
    align-items: center;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    overflow: hidden;
}

.search-input {
    padding: 8px 12px;
    border: none;
    background: transparent;
    color: var(--text-primary);
    font-size: 13px;
    outline: none;
    width: 140px;
}

.search-input::placeholder {
    color: var(--text-tertiary);
}

.search-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px 12px;
    border: none;
    background: transparent;
    color: var(--text-secondary);
    cursor: pointer;
    transition: color 0.2s ease;
}

.search-btn:hover {
    color: var(--accent-primary);
}

.search-btn svg {
    width: 16px;
    height: 16px;
}

.card-content {
    min-height: 240px;
}

.loading-skeleton {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px 0;
}

.skeleton-line {
    height: 24px;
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
