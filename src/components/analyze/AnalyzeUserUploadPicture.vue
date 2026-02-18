<template>
    <div id="analyzeTag" v-if="userInfo.userRole === roleEnum.IS_ADMIN">
        <a-card title="用户上传行为分析">
            <v-chart :option="options" style="height: 320px; max-height: 100%;" :loading="loading"></v-chart>
            <template #extra>
            <a-space>
                <a-segmented v-model:value="timeDimension" :options="timeDimensionOptions" />
                <a-input-search placeholder="请输入用户ID" @search="doSearch" enter-button="搜索"></a-input-search>
            </a-space>
            </template>
        </a-card>
    </div>
</template>

<script setup>
import { message } from 'ant-design-vue';
import { computed, onMounted, reactive, ref, watchEffect } from 'vue';
import VChart from 'vue-echarts'
import 'echarts'
import 'echarts-wordcloud'
import request from '@/common/request';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';
const timeDimensionOptions = reactive(['日', '周', '月']);
const timeDimension = ref(timeDimensionOptions[0]);
const dateFormatMap = {
    '日': 'day',
    '周': 'week',
    '月': 'month',
}
const userStore = useUserLoginStore();
const userInfo = computed(() => userStore.loginUser);
const loading = ref(false);
const userId = ref('');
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
const doSearch = (value) => {
    //判断value是否为纯数字
    if(value && !/^\d+$/.test(value)){
        message.error('请输入有效的用户ID');
        return;
    }
    userId.value = value;
}
const dataList = ref([]);
const fetchData = async () => {
    loading.value = true;
    const res = await request.post('/api/analyze/user/upload', {
        spaceId: props.spaceId,
        queryAll: props.queryAll,
        queryPublic: props.queryPublic,
        timeDimension: dateFormatMap[timeDimension.value],
        userId: userId.value,
    });
    try {
        if (res?.code === 200) {
            dataList.value = res.data;
        } else {
            message.error('用户上传统计失败: ' + res?.message);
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
    const periods = dataList.value.map((item) => item.period) // 时间区间
    const counts = dataList.value.map((item) => item.count) // 上传数量

    return {
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: periods, name: '时间区间' },
        yAxis: { type: 'value', name: '上传数量' },
        series: [
            {
                name: '上传数量',
                type: 'line',
                data: counts,
                smooth: true, // 平滑折线
                emphasis: {
                    focus: 'series',
                },
            },
        ],
    }
})
</script>

<style scoped></style>