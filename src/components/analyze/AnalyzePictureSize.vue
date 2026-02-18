<template>
    <div id="analyzeTag">
        <a-card title="图片大小分布">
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
    const res = await request.post('/api/analyze/picture/size', {
        spaceId: props.spaceId,
        queryAll: props.queryAll,
        queryPublic: props.queryPublic,
    });
    try {
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('图片大小统计失败: ' + res?.message);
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
  const pieData = dataList.value.map((item) => ({
    name: item.sizeRange,
    value: item.count,
  }))

  return {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      top: 'bottom',
    },
    series: [
      {
        name: '图片大小',
        type: 'pie',
        radius: '50%',
        data: pieData,
      },
    ],
  }
})



</script>

<style scoped></style>