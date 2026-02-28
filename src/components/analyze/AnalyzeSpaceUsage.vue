<template>
    <div id="analyzeSpaceUsage" class="analyze-card">
        <div class="card-header">
            <svg class="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>
                <path d="M22 12A10 10 0 0 0 12 2v10z"/>
            </svg>
            <h3 class="card-title">存储空间</h3>
        </div>
        
        <div class="card-content">
            <div class="stat-row">
                <div class="stat-item">
                    <div class="stat-label">已用存储</div>
                    <div class="stat-value">{{ formatSize(data.usedSize) }}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">总容量</div>
                    <div class="stat-value">{{ data.maxSize ? formatSize(data.maxSize) : '无限制' }}</div>
                </div>
            </div>
            
            <div class="progress-ring-container">
                <svg class="progress-ring" viewBox="0 0 120 120">
                    <circle 
                        class="progress-ring-bg" 
                        cx="60" 
                        cy="60" 
                        r="50" 
                        fill="none" 
                        stroke-width="10"
                    />
                    <circle 
                        class="progress-ring-fill" 
                        cx="60" 
                        cy="60" 
                        r="50" 
                        fill="none" 
                        stroke-width="10"
                        :stroke-dasharray="circumference"
                        :stroke-dashoffset="progressOffset"
                    />
                </svg>
                <div class="progress-text">
                    <span class="progress-value">{{ Math.round((data.sizeUsageRatio || 0) * 100) }}</span>
                    <span class="progress-unit">%</span>
                </div>
            </div>
            
            <div class="stat-row">
                <div class="stat-item">
                    <div class="stat-label">已用数量</div>
                    <div class="stat-value">{{ data.usedCount || 0 }}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">总数量</div>
                    <div class="stat-value">{{ data.maxCount ?? '无限制' }}</div>
                </div>
            </div>
            
            <div class="progress-bar-container">
                <div class="progress-bar">
                    <div 
                        class="progress-bar-fill" 
                        :style="{ width: `${Math.min((data.countUsageRatio || 0) * 100, 100)}%` }"
                    ></div>
                </div>
                <span class="progress-label">{{ Math.round((data.countUsageRatio || 0) * 100) }}%</span>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, onMounted, watchEffect } from 'vue';
import { formatSize } from '@/common/formatUtil';
import request from '@/common/request';
import { message } from 'ant-design-vue';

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

const data = ref({
    usedSize: 0,
    maxSize: 0,
    usedCount: 0,
    maxCount: 0,
    sizeUsageRatio: 0,
    countUsageRatio: 0,
});

const circumference = 2 * Math.PI * 50;

const progressOffset = computed(() => {
    const ratio = data.value.sizeUsageRatio || 0;
    return circumference * (1 - ratio);
});

const fetchData = async () => {
    try {
        const res = await request.post('/api/analyze/space/usage', {
            spaceId: props.spaceId,
            queryAll: props.queryAll,
            queryPublic: props.queryPublic,
        });
        if (res?.code === 200) {
            data.value = res.data;
        } else {
            message.error('空间分析异常: ' + res?.message);
        }
    } catch (error) {
        console.error('Failed to fetch space usage:', error);
    }
};

onMounted(() => {
    fetchData();
});

watchEffect(() => {
    fetchData();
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
    margin-bottom: 20px;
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
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.stat-row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
}

.stat-item {
    flex: 1;
    text-align: center;
    padding: 12px;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
}

.stat-label {
    font-size: 12px;
    color: var(--text-tertiary);
    margin-bottom: 4px;
}

.stat-value {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
}

.progress-ring-container {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 0;
}

.progress-ring {
    width: 140px;
    height: 140px;
    transform: rotate(-90deg);
}

.progress-ring-bg {
    stroke: var(--bg-tertiary);
}

.progress-ring-fill {
    stroke: var(--accent-primary);
    stroke-linecap: round;
    transition: stroke-dashoffset 0.5s ease;
}

.progress-text {
    position: absolute;
    display: flex;
    align-items: baseline;
    gap: 2px;
}

.progress-value {
    font-size: 32px;
    font-weight: 700;
    color: var(--text-primary);
    font-family: var(--font-display);
}

.progress-unit {
    font-size: 16px;
    color: var(--text-secondary);
}

.progress-bar-container {
    display: flex;
    align-items: center;
    gap: 12px;
}

.progress-bar {
    flex: 1;
    height: 8px;
    background: var(--bg-tertiary);
    border-radius: 4px;
    overflow: hidden;
}

.progress-bar-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-primary), #f97316);
    border-radius: 4px;
    transition: width 0.5s ease;
}

.progress-label {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-secondary);
    min-width: 40px;
    text-align: right;
}
</style>
