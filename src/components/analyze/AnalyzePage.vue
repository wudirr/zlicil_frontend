<template>
    <div id="analyzePage">
        <a-row :gutter="[16,16]">
            <a-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24" :xxl="12">
                <AnalyzeSpaceUsage :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </a-col>
            <a-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24" :xxl="12">
                <AnalyzeCategory :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </a-col>
            <a-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24" :xxl="12">
                <AnalyzeTag :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </a-col>
            <a-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24" :xxl="12">
                <AnalyzePictureSize :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </a-col>
            <a-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24" :xxl="12">
                <AnalyzeUserUploadPicture :query-all="queryAll" :query-public="queryPublic" :space-id="spaceId" />
            </a-col>
            <a-col :xs="24" :sm="24" :md="24" :lg="24" :xl="24" :xxl="12" v-if="spaceId === ''">
                <AnalyzeSpaceTopN />
            </a-col>
        </a-row>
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
    //两个!!表示将值转化成布尔值,如果值为1 -> true, 0 -> false
    return !!route.query.queryAll;
})
const queryPublic = computed(() => {
    return !!route.query.queryPublic;
})
const spaceId = computed(() => {
    return route.query.spaceId || '';
})

</script>

<style scoped></style>