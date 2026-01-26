<template>
    <div id="basicLayout">
        <a-layout style = "min-height: 100vh;">
            <a-layout-header class="header"><GlobalHeader /></a-layout-header>
            <a-layout-content class="content"><RouterView /></a-layout-content>
            <a-layout-footer class="footer">
                <a href="https://github.com/wudirr" style="font-size: large;">zelin出版社</a>
            </a-layout-footer>
        </a-layout>
    </div>
</template>

<script setup>
import GlobalHeader from '@/components/GlobalHeader.vue';
import { ref } from 'vue';

</script>

<style scoped>
#basicLayout .footer{
    background: #fefefefe;
    position: fixed;
    bottom: 0px;
    left: 0px;
    right: 0px;
    text-align: center;
}
#basicLayout .content{
    margin-top: 16px;
    margin-bottom: 26px;
    padding: 48px;
    background: linear-gradient(to right,#efefef,#ffffff);
}
#basicLayout .header{
    background: white;
    box-shadow: 0px 2px 10px rgb(157, 218, 247);
}
</style>