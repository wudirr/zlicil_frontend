<template>
    <div id="analyzePage">
        <div class="page-header">
            <h2 class="page-title">空间分析</h2>
            <div class="header-info" v-if="spaceId">
                <span class="info-badge">空间ID: {{ spaceId }}</span>
            </div>
        </div>
        
        <div class="analyze-grid">
            <div class="grid-item">
                <AnalyzeSpaceUsage :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </div>
            <div class="grid-item">
                <AnalyzeCategory :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </div>
            <div class="grid-item">
                <AnalyzeTag :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </div>
            <div class="grid-item">
                <AnalyzePictureSize :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </div>
            <div class="grid-item">
                <AnalyzeUserUploadPicture :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </div>
            <div class="grid-item">
                <AnalyzeSpaceTopN />
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import AnalyzeCategory from './AnalyzeCategory.vue';
import AnalyzePictureSize from './AnalyzePictureSize.vue';
import AnalyzeSpaceTopN from './AnalyzeSpaceTopN.vue';
import AnalyzeSpaceUsage from './AnalyzeSpaceUsage.vue';
import AnalyzeTag from './AnalyzeTag.vue';
import AnalyzeUserUploadPicture from './AnalyzeUserUploadPicture.vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const queryAll = computed(() => {
    return !!route.query.queryAll;
});

const queryPublic = computed(() => {
    return !!route.query.queryPublic;
});

const spaceId = computed(() => {
    return route.query.spaceId || '';
});
</script>

<style scoped>
#analyzePage {
    max-width: 1440px;
    margin: 0 auto;
    padding: 24px;
}

.page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    flex-wrap: wrap;
    gap: 12px;
}

.page-title {
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: 700;
    color: var(--text-primary);
    margin: 0;
}

.info-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 12px;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
    font-size: 13px;
    color: var(--text-secondary);
    font-family: var(--font-body);
}

.analyze-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
}

.grid-item {
    min-width: 0;
}

@media (max-width: 1024px) {
    .analyze-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 768px) {
    #analyzePage {
        padding: 16px;
    }
    
    .page-title {
        font-size: 24px;
    }
}
</style>
