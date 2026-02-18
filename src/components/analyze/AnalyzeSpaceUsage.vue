<template>
    <div id="analyzeSpaceUsage">
    <a-flex gap="middle">
        <a-card title="存储空间" style="width: 50%">
        <div style="text-align: center;">
        <h3>{{ formatSize(data.usedSize) }} / {{ data.maxSize ? formatSize(data.maxSize) : '无限制'}}</h3>
                <a-progress stroke-linecap="square" :percent="data.sizeUsageRatio * 100.0 ?? 0" type="dashboard" />
        </div>
        
        </a-card>
        <a-card title="图片数量" style="width: 50%">
        <div style="text-align: center;">
        <h3>{{ data.usedCount }} / {{ data.maxCount ?? '无限制'}}</h3>
                <a-progress stroke-linecap="square" :percent="data.countUsageRatio * 100.0 ?? 0" type="dashboard" />
        </div>
        
        </a-card>
    </a-flex>
    </div>
</template>

<script setup>
import { formatSize } from '@/common/formatUtil';
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { onMounted, ref, watchEffect } from 'vue';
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
const data = ref({});
const fetchData = async () => {
    const res = await request.post('/api/analyze/space/usage',{
        spaceId: props.spaceId,
        queryAll: props.queryAll,
        queryPublic: props.queryPublic,
    })
    if(res?.code === 200){
        data.value = res.data;
    }else{
        message.error('空间分析异常: ' + res?.message);
    }
}
onMounted(() => {
    fetchData();
})
watchEffect(() => {
    fetchData();
})
</script>

<style scoped>

</style>