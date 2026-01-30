<template>
  <div id="App">
    <template v-if="route.path.includes('/user') && !route.path.includes('/manager') ">
      <RouterView />
    </template>
    <template v-else>
      <BasicLayout />
    </template>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router';
import BasicLayout from './layout/BasicLayout.vue';
import index from '@/access/index'
const route = useRoute();
</script>

<style scoped></style>
