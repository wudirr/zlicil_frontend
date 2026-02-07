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
import { onMounted, ref, h } from 'vue';
import routes from '@/common/routes';
import { useRouter } from 'vue-router';
const openKeys = ref(['/']);
const menuItems = ref([])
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
})
const router = useRouter();
router.afterEach((to, from, next) => {
    if(to.path.includes('space') && !to.path.includes('manager')){
        openKeys.value = ['/mySpace']
    }else{
        openKeys.value = [to.path];
    }
})
const doClick = ({ key }) => {
    router.push({
        path: key,
    })
}
</script>

<style scoped>
#globalSider .ant-layout {
    background: none !important;
}
</style>