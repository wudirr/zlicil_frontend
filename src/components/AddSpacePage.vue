<template>
    <div id="addSpacePage">
        <h1 v-if="spaceId && spaceId !== ''">扩展空间</h1>
        <h1 v-else-if="spaceType === SPACE_TYPE_ENUM.PRIVATE">创建私人空间</h1>
        <h1 v-else-if="spaceType === SPACE_TYPE_ENUM.TEAM">创建团队空间</h1>
        <div style="margin-top: 20px;"></div>
        <a-form :model="spaceParams" name="pictureForm" autocomplete="off" layout="vertical"
            @finishFailed="onFinishFailed">
            <a-form-item label="空间名称" name="name" :rules="[{ required: true, message: '必填' }]" v-if="!spaceId">
                <a-input v-model:value="spaceParams.name" placeholder="填写空间名称" size="large" class="custom-input" />
            </a-form-item>
            <a-form-item label="空间级别" name="level" :rules="[{ required: true, message: '必填' }]">
                <a-select v-model:value="spaceParams.level" :options="SPACE_LEVEL_OPTIONS" placeholder="空间级别"
                    style="min-width: 180px" allow-clear :firstActiveValue="spaceParams.level" />
            </a-form-item>
            <a-form-item label="空间最大容量" name="maxTotal" v-if="spaceId && spaceId !== ''">
                <a-input v-model:value="spaceParams.maxTotal" placeholder="空间最大容量" style="min-width: 180px"
                    allow-clear />
            </a-form-item>
            <a-form-item label="空间最大存储" name="maxSize" v-if="spaceId && spaceId !== ''">
                <a-input v-model:value="spaceParams.maxSize" placeholder="空间最大存储" style="min-width: 180px"
                    allow-clear />
            </a-form-item>
            <a-form-item class="submit-item">
                <a-button type="primary" html-type="submit" size="large" block class="submit-btn" :loading="loading"
                    @click="onSubmit">
                    <span class="btn-icon">✨</span>
                    提交
                </a-button>
            </a-form-item>
        </a-form>
        <a-card title="空间级别介绍">
            <a-typography-paragraph>
                * 目前仅支持开通普通版，如需升级空间，请联系
                <a href="https://github.com/wudirr" target="_blank">程序员小宇</a>。
            </a-typography-paragraph>
            <a-typography-paragraph v-for="spaceLevel in spaceLevelDesc">
                <StarTwoTone v-if="SPACE_LEVEL_MAP[SPACE_LEVEL_ENUM.PROCESSIONAL] === spaceLevel.text" />
                <ThunderboltTwoTone v-if="SPACE_LEVEL_MAP[SPACE_LEVEL_ENUM.COMMON] === spaceLevel.text" />
                <RocketTwoTone v-if="SPACE_LEVEL_MAP[SPACE_LEVEL_ENUM.FLAGSHIP] === spaceLevel.text" />
                {{ spaceLevel.text }}： 大小 {{ formatSize(spaceLevel.maxSize) }}， 数量
                {{ spaceLevel.maxCount }}
            </a-typography-paragraph>
        </a-card>

    </div>
</template>

<script setup>
import request from '@/common/request';
import { message } from 'ant-design-vue';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { SPACE_LEVEL_MAP, SPACE_LEVEL_OPTIONS, SPACE_LEVEL_ENUM } from '@/common/spaceLevel';
import { formatSize } from '@/common/formatUtil';
import { StarTwoTone, ThunderboltTwoTone, RocketTwoTone } from '@ant-design/icons-vue';
import { SPACE_TYPE_ENUM } from '@/common/SpaceTypeEnum';
const loading = ref(false);
const spaceParams = ref({
    level: '普通版'
})
const spaceType = computed(() => {
    if (route.query?.spaceType) {
        return Number(route.query?.spaceType)
    }
    return SPACE_TYPE_ENUM.PRIVATE;
})
const route = useRoute();
const spaceId = ref(route.query.spaceId);
const spaceLevelDesc = ref([])
onMounted(async () => {
    const res = await request.get('/api/space/get/level');
    if (res?.code === 200) {
        spaceLevelDesc.value = res.data;
    } else {
        message.error('未知错误')
    }
    if (spaceId.value && spaceId.value !== '') {
        const spaceRes = await request.post('/api/space/get/list', {
            current: 1,
            pageSize: 1,
            id: spaceId.value
        })
        if (spaceRes?.code === 200) {
            spaceParams.value = spaceRes.data.records[0]
            spaceParams.value.level = SPACE_LEVEL_MAP[spaceParams.value.level]
        } else {
            message.error(`查询空间失败:${spaceRes.message}`)
        }
    }
})
const router = useRouter();
const number2Level = () => {
    if (spaceParams.value.level === SPACE_LEVEL_MAP[SPACE_LEVEL_ENUM.COMMON]) {
        spaceParams.value.level = SPACE_LEVEL_ENUM.COMMON
        return;
    }
    if (spaceParams.value.level === SPACE_LEVEL_MAP[SPACE_LEVEL_ENUM.PROCESSIONAL]) {
        spaceParams.value.level = SPACE_LEVEL_ENUM.PROCESSIONAL
        return;
    }
    if (spaceParams.value.level === SPACE_LEVEL_MAP[SPACE_LEVEL_ENUM.FLAGSHIP]) {
        spaceParams.value.level = SPACE_LEVEL_ENUM.FLAGSHIP
        return;
    }
}
const onSubmit = async () => {
    if (spaceParams.value.name === '' || !spaceParams.value.name) {
        message.error('空间名称为空')
        return;
    }
    if (!spaceParams.value.level || spaceParams.value.level === '') {
        message.error('请指定空间等级')
        return;
    }
    try {
        loading.value = true;
        if (spaceId.value && spaceId.value !== '') {
            number2Level();
            const res = await request.post('/api/space/update', {
                ...spaceParams.value,
                id: spaceId.value,
                spaceType: spaceType.value,
            })
            if (res?.code === 200) {
                message.success('扩展成功');
                loading.value = false;
                router.back();
            } else {
                message.error(`扩展失败:${res?.message}`)
                loading.value = false;
            }
        } else {
            number2Level();
            const res = await request.post('/api/space/add', {
                ...spaceParams.value,
                spaceType: spaceType.value,
            });
            if (res?.code === 200) {
                message.success('创建成功');
                loading.value = false;
                window.location.href = `/`;
            } else {
                message.error(`创建失败:${res?.message}`)
                loading.value = false;
                router.push('/')
            }
        }
    } catch (e) {
        message.error('创建失败');
        loading.value = false;
    }
}
</script>

<style scoped>
#addSpacePage {
    max-width: 900px;
    min-width: 680px;
    margin: 0 auto;
}
</style>