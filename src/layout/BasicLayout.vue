<template>
    <div id="basicLayout">
        <a-layout style="min-height: 100vh;">
            <a-layout-header class="header">
                <GlobalHeader />
            </a-layout-header>
            <a-layout>
                <GlobalSider class="sider" v-if="useUserLoginStore().loginUser.userRole !== roleEnum.NO_LOGIN"/>
                <a-layout-content class="content">
                    <RouterView />
                </a-layout-content>
            </a-layout>
            <a-layout-footer class="footer">
                <a href="https://github.com/wudirr" style="font-size: large;">zelin出版社</a>
            </a-layout-footer>
        </a-layout>
    </div>
</template>

<script setup>
import roleEnum from '@/common/roleEnum';
import GlobalHeader from '@/components/GlobalHeader.vue';
import GlobalSider from '@/components/GlobalSider.vue';
import { useUserLoginStore } from '@/stores/userLogin';
import { ref } from 'vue';

</script>

<style scoped>
#basicLayout .footer {
    background: #fefefefe;
    position: fixed;
    bottom: 0px;
    left: 0px;
    right: 0px;
    text-align: center;
}

#basicLayout .content {
    margin-top: 5px;
    margin-bottom: 45px;
    padding: 24px;
    background: linear-gradient(to right, #ffffff, #ffffff);
}

#basicLayout .header {
    background: white;
}
#basicLayout .sider {
    margin-top: 20px;
    background: white;
}
#basicLayout .ant-layout {
    background: none;
}
</style>