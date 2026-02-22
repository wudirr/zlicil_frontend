<template>
  <a-result status="404" title="404" sub-title="页面走丢啦">
    <template #extra>
      <a-button type="primary" @click="goBack">返回首页</a-button>
    </template>
  </a-result>
</template>

<script setup>
import { useRouter } from 'vue-router';
const router = useRouter();
const goBack = () => {
  router.push('/')
}
</script>

<style lang="scss" scoped>

</style>