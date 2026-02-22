<template>
    <div id="globalHeader">
        <a-row :wrap="false">
            <a-col flex="200px">
                <div class="title_bar">
                    <img src="../assets/logo.png" alt="logo" class="image">
                    <div class="title">zelin智能云图库</div>
                </div>
            </a-col>
            <a-col flex="auto">
                <a-menu v-model:selectedKeys="current" mode="horizontal" :items="items" @click="doClick" />
            </a-col>
            <a-col flex="100px">
                <div v-if="userStore.loginUser.userRole === roleEnum.NO_LOGIN">
                    <a-button type="primary" size="large" shape="round" @click="login">登录</a-button>
                </div>
                <div v-else>
                    <a-dropdown>
                        <a-avatar :src="userStore.loginUser.userAvatar" size="large" />
                        <template #overlay>
                            <a-menu>
                                <a-menu-item @click="toPerson">
                                    <UserOutlined />
                                    个人主页
                                </a-menu-item>
                                <a-menu-item @click="toPicture">
                                    <PictureOutlined />
                                    我的图库
                                </a-menu-item>
                                <a-menu-item @click="logOut">
                                    <LogoutOutlined />
                                    登出
                                </a-menu-item>
                            </a-menu>
                        </template>
                    </a-dropdown>
                    <span style="margin-left: 12px; color: grey;">{{ userStore.loginUser.userName ?? '未登录' }}</span>
                </div>
            </a-col>
        </a-row>
    </div>
</template>

<script setup>
import { h, onMounted, ref } from 'vue';
import { LogoutOutlined, UserOutlined, PictureOutlined } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';
import request from '@/common/request';
import { message } from 'ant-design-vue';
import routes from '@/common/routes';
const current = ref(['/']);
const userStore = useUserLoginStore();
const items = ref([
]);

// 先获取一次登录用户，再根据角色过滤路由
let tmpRoutes = routes;
onMounted(async () => {
    await userStore.getUser();
    const loginRole = userStore.loginUser?.userRole ?? roleEnum.NO_LOGIN;
    tmpRoutes = routes.filter((route) => {
        const routeAccess = route.meta?.access ?? roleEnum.NO_LOGIN;
        // 公开路由
        if (routeAccess === roleEnum.NO_LOGIN) {
            return true;
        }
        // 未登录用户不能访问需要权限的路由
        if (loginRole === roleEnum.NO_LOGIN) {
            /* console.log(loginRole) */
            return false;
        }
    
        // 仅管理员可见
        if (routeAccess === roleEnum.IS_ADMIN && loginRole !== roleEnum.IS_ADMIN) {
            return false;
        }
        return true;
    });
    tmpRoutes.forEach((route) => {
        if (route.is_hidden) {
            return
        }
        items.value.push({
            key: route.path,
            icon: () => h(route.icon),
            label: route.name,
            title: route.name
        })
    })
})
const router = useRouter();
const doClick = ({ key }) => {
    router.push({
        path: key,
    })
}
const toPerson = () => {
    message.error('功能待开发')
}
const toPicture = async () => {
    //首先判断当前用户是否登录
    const user = useUserLoginStore().loginUser;
    if (user.id === '' || !user.id || user.userRole === roleEnum.NO_LOGIN) {
        //这个时候跳转到登录页面
        router.replace('/user/login');
        return;
    }
    //然后判断当前用户是否拥有空间,如果没有跳转到创建空间界面
    const searchParams = ref({
        "current": 1,
        "pageSize": 1,
        "userId": user.id
    })
    const res = await request.post('/api/space/get/list/vo',searchParams.value);
    if(res?.code === 200){
        if(res?.data?.records.length <= 0){
            //这个时候跳转到创建空间页面
            router.replace('/addSpace');
        }else{
            //跳转到空间页面
            router.replace(`/space/${res?.data?.records[0].id}`)
        }
    }else{
        message.warn('请先创建空间')
    }
}
const login = () => {
    router.push({
        path: '/user/login'
    })
}
const logOut = async () => {
    const res = await request.get('/api/user/logout');
    if (res.code === 200) {
        message.success('退出成功');
        router.push({
            path: '/user/login'
        })
    } else {
        message.error('退出失败');
    }
}
router.afterEach((to, from, next) => {
    if(to.matched.length === 0){
        router.push('/notFound')
    }
    current.value = [to.path];
})
</script>

<style scoped>
#globalHeader .image {
    width: 64px;
}

#globalHeader .title_bar {
    display: flex;
    align-items: center;
}

#globalHeader .title {
    margin-left: 16px;
    font-size: 17px;
    text-shadow: 1px 1px 2px rgb(204, 198, 198), 0 0 25px rgb(225, 225, 245), 0 0 5px rgb(110, 110, 248);
}
</style>