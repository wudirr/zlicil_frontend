<template>
    <div id="globalSider">
        <a-layout-sider width="200" style="background: #fff" breakpoint="lg" collapsedWidth="0">
            <a-menu v-model:selectedKeys="openKeys" mode="inline" @click="doClick"
                :style="{ height: '100%', borderRight: 0 }" :items="menuItems">
            </a-menu>
        </a-layout-sider>
    </div>
</template>

<script setup>
import { onMounted, ref, h, computed, watch } from 'vue';
import routes from '@/common/routes';
import { useRouter } from 'vue-router';
import {
    TeamOutlined,
} from '@ant-design/icons-vue';
import request from '@/common/request';
import { message } from 'ant-design-vue';
const openKeys = ref(['/']);
const menuItems = ref([])
const teamList = ref([]);
onMounted(() => {
    routes.forEach((route) => {
        if (!route.is_sider) {
            return;
        }
        menuItems.value.push({
            key: route.path,
            icon: () => h(route.icon),
            label: route.name,
            title: route.name
        })
    })
    menuItems.value.push({
        key: '/addSpace?spaceType=1',
        label: '创建团队',
        icon: () => h(TeamOutlined),
    },)
    //获取我加入的团队空间
    fetchMyTeamSpace();
})
watch(teamList, () => {
    if (teamList.value.length >= 1) {
        //添加一级子菜单
        const teamListMenu = teamList.value.map((space) => {
            return {
                key: `/space/${space?.id}`,
                label: space.name
            }
        })
        menuItems.value.push({
            key: '/teamSpace',
            label: '我的团队',
            children: teamListMenu
        })
    }
})
const router = useRouter();
router.afterEach((to, from, next) => {
    const path = to.fullPath;
    const parts = path.split('/')
    if (parts[parts.length - 2] === 'space') {
        const id = parts[parts.length - 1]
        const tmpList = teamList.value.filter((space) => {
            return space.id === id;
        })
        if(tmpList.length < 1){
            openKeys.value = ['/mySpace'];
        }else{
            openKeys.value = [path];
        }
    }else{
        openKeys.value = [path];
    }
})
const fetchMyTeamSpace = async () => {
    const res = await request.post('/api/spaceUser/get/added');
    if (res?.code === 200) {
        teamList.value = res.data;
    } else {
        message.error(`获取团队失败${res?.message}`)
    }
}
const doClick = ({ key }) => {
    router.push(key)
}
</script>

<style scoped>
#globalSider .ant-layout {
    background: none !important;
}
</style>