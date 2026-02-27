<template>
  <div class="app-pagination" v-if="total > 0">
    <div class="app-pagination__pages">
      <button 
        class="app-pagination__btn"
        :disabled="current === 1"
        @click="goToPage(current - 1)"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="2" fill="none"/>
        </svg>
      </button>
      
      <template v-for="page in visiblePages" :key="page">
        <span v-if="page === '...'" class="app-pagination__ellipsis">...</span>
        <button 
          v-else
          class="app-pagination__page"
          :class="{ 'app-pagination__page--active': page === current }"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
      </template>
      
      <button 
        class="app-pagination__btn"
        :disabled="current === totalPages"
        @click="goToPage(current + 1)"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M6 12L10 8L6 4" stroke="currentColor" stroke-width="2" fill="none"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  current: {
    type: Number,
    default: 1
  },
  pageSize: {
    type: Number,
    default: 10
  },
  total: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['change'])

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

const visiblePages = computed(() => {
  const pages = []
  const total = totalPages.value
  const current = props.current
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    if (current <= 3) {
      pages.push(1, 2, 3, 4, '...', total)
    } else if (current >= total - 2) {
      pages.push(1, '...', total - 3, total - 2, total - 1, total)
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', total)
    }
  }
  
  return pages
})

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value && page !== props.current) {
    emit('change', page, props.pageSize)
  }
}
</script>

<style scoped>
.app-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 16px 0;
}

.app-pagination__pages {
  display: flex;
  align-items: center;
  gap: 4px;
}

.app-pagination__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.app-pagination__btn:hover:not(:disabled) {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.app-pagination__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.app-pagination__page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  padding: 0 10px;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 14px;
  color: var(--text-primary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.app-pagination__page:hover {
  background: var(--bg-tertiary);
}

.app-pagination__page--active {
  background: var(--accent-primary);
  color: white;
}

.app-pagination__page--active:hover {
  background: var(--accent-primary);
}

.app-pagination__ellipsis {
  padding: 0 8px;
  color: var(--text-tertiary);
}
</style>
