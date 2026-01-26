<template>
  <div class="about">
    <h1>This is an about page</h1>
    {{ count }}
  </div>
</template>
<script setup>
import { useCounterStore } from '@/stores/counter';
import { ref } from 'vue';
const counterStore = useCounterStore();
const count = counterStore.count;
counterStore.increment();
</script>
<style>
@media (min-width: 1024px) {
  .about {
    min-height: 100vh;
    display: flex;
    align-items: center;
  }
}
</style>
