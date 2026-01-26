<template>
  <BasicLayout />
</template>

<script setup>
import BasicLayout from './layout/BasicLayout.vue';
import { useUserLoginStore } from './stores/userLogin';
const userStore = useUserLoginStore();
userStore.getUser();
</script>

<style scoped></style>
