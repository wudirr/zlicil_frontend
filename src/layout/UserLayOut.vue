<template>
    <div id="userLayOut">
        <a-layout>
            <a-layout-header class="header">
                <!-- <GlobalHeader /> -->
                <a-space>
                    <img src="../assets/logo.png" class="img">
                    <div>
                        <h1>zelin智能云图库</h1>
                    </div>
                </a-space>
            </a-layout-header>
            <a-layout-content class='content' :style="{ backgroundImage: backgroundImage }">
                <div class="content-mask">
                    <div class="content-inner">
                        <router-view />
                    </div>
                </div>
            </a-layout-content>
            <a-layout-footer class="footer">
                <a href="https://github.com/wudirr" class="astyle"><span style="color:deepskyblue">zelin出版社</span></a>
            </a-layout-footer>
        </a-layout>
    </div>
</template>
<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import userLoginBg from '@/assets/userLogin.png';
import userRegisterBg from '@/assets/userRegister.png';

const route = useRoute();

// 根据当前路由动态设置背景图片
const backgroundImage = computed(() => {
    const path = route.path;
    if (path.includes('/register')) {
        return `url(${userRegisterBg})`;
    } else if (path.includes('/login')) {
        return `url(${userLoginBg})`;
    }
    return `url(${userLoginBg})`; // 默认使用登录页背景
});
</script>
<style scoped>
#userLayOut {
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

#userLayOut :deep(.arco-layout) {
    height: 100%;
    display: flex;
    flex-direction: column;
}

#userLayOut .header {
    margin-bottom: 0;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 16px 24px;
    display: flex;
    align-items: center;
    justify-content: center;
}

#userLayOut .img {
    width: 64px;
    height: 64px;
    margin-right: 16px;
}

#userLayOut .header h1 {
    margin: 0;
    font-size: 32px;
    font-weight: 700;
    background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.content {
    margin-bottom: 0;
    flex: 1;
    position: relative;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    background-attachment: fixed;
    overflow: hidden;
}

.content-mask {
    position: relative;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at top left, rgba(255, 255, 255, 0.55), transparent 55%),
        radial-gradient(circle at bottom right, rgba(241, 204, 230, 0.55), transparent 55%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 16px;
}

.content-inner {
    width: 100%;
    max-width: 420px;
    box-sizing: border-box;
}

.footer {
    background: rgba(241, 240, 240, 0.3);
    backdrop-filter: blur(10px);
    padding: 16px;
    position: relative;
    text-align: center;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

/* 小屏幕适配 */
@media (max-width: 768px) {
    .content {
        background-attachment: scroll;
        background-size: cover;
        background-position: center;
    }

    .footer {
        background: rgba(241, 240, 240, 0.4);
    }
}

/* 超小屏幕适配 */
@media (max-width: 480px) {
    .content {
        background-size: cover;
        background-position: center;
    }
}

.astyle {
    text-decoration: none;
    color: #666;
    transition: color 0.3s ease;
}

.astyle:hover {
    color: #ff6b9d;
}

.astyle span {
    transition: color 0.3s ease;
}
</style>
