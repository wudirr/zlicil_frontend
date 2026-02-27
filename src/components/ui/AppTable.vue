<template>
  <div class="app-table-wrapper">
    <table class="app-table">
      <thead class="app-table__head">
        <tr>
          <th 
            v-for="column in columns" 
            :key="column.key"
            :style="{ width: column.width }"
          >
            {{ column.title }}
          </th>
        </tr>
      </thead>
      <tbody class="app-table__body">
        <tr v-if="loading" v-for="n in 5" :key="n">
          <td v-for="column in columns" :key="column.key">
            <div class="skeleton" :style="{ width: '60%' }"></div>
          </td>
        </tr>
        <tr v-else-if="data.length === 0">
          <td :colspan="columns.length" class="app-table__empty">
            暂无数据
          </td>
        </tr>
        <tr 
          v-else 
          v-for="(record, index) in data" 
          :key="index"
          @click="$emit('row-click', record)"
        >
          <td v-for="column in columns" :key="column.key">
            <slot :name="column.key" :record="record" :column="column">
              {{ record[column.dataIndex] }}
            </slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  columns: {
    type: Array,
    required: true
  },
  data: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['row-click'])
</script>

<style scoped>
.app-table-wrapper {
  overflow-x: auto;
  border-radius: var(--radius-md);
  background: var(--bg-secondary);
}

.app-table {
  width: 100%;
  border-collapse: collapse;
}

.app-table__head {
  background: var(--bg-tertiary);
}

.app-table__head th {
  padding: 14px 16px;
  text-align: left;
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
}

.app-table__body tr {
  transition: background var(--transition-fast);
  cursor: pointer;
}

.app-table__body tr:hover {
  background: var(--bg-tertiary);
}

.app-table__body td {
  padding: 14px 16px;
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-light);
}

.app-table__empty {
  text-align: center;
  padding: 60px 16px;
  color: var(--text-tertiary);
}

.skeleton {
  height: 16px;
  background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 4px;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
