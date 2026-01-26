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
            <a-col flex="200px">
                <div v-if="userStore.loginUser.userRole === roleEnum.NO_LOGIN">
                    <a-button type="primary" size="large" shape="round">登录</a-button>
                </div>
                <div v-else>
                    {{ userStore.loginUser.userName?? '未登录' }}
                </div>
            </a-col>
        </a-row>
    </div>
</template>

<script setup>
import { h, ref } from 'vue';
import { HomeOutlined, AppstoreOutlined } from '@ant-design/icons-vue';
import { useRouter } from 'vue-router';
import { useUserLoginStore } from '@/stores/userLogin';
import roleEnum from '@/common/roleEnum';
const current = ref([]);
const userStore = useUserLoginStore();
const items = ref([
    {
        key: '/',
        icon: () => h(HomeOutlined),
        label: '主页',
        title: '主页',
    },
    {
        key: '/about',
        icon: () => h(AppstoreOutlined),
        label: '关于我',
        title: '关于我',
    },
    {
        key: 'alipay',
        label: h(
            'a',
            {
                href: 'https://antdv.com',
                target: '_blank',
            },
            '页面跳转',
        ),
        title: '页面跳转',
    },
]);
const router = useRouter();
const doClick = ({ key }) => {
    router.push({
        path: key,
    })
}
router.afterEach((to, from, next) => {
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