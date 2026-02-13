<template>
  <a-result status="403" title="403" sub-title="Sorry, you are not authorized to access this page.">
    <template #extra>
      <a-button type="primary" @click="goBack">返回首页</a-button>
    </template>
  </a-result>
</template>
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
const router = useRouter();
const goBack = () => {
  router.push('/')
}
</script>

<style scoped></style>