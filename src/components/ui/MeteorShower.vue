<template>
  <div class="meteor-shower">
    <div 
      v-for="i in meteorCount" 
      :key="i" 
      class="meteor"
      :style="getMeteorStyle(i)"
    >
      <div class="meteor-tail"></div>
    </div>
  </div>
</template>

<script setup>
const meteorCount = 15

const getMeteorStyle = (index) => {
  const delay = Math.random() * 15
  const duration = 4 + Math.random() * 6
  const left = 10 + Math.random() * 80
  
  return {
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    left: `${left}%`,
  }
}
</script>

<style scoped>
.meteor-shower {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.meteor {
  position: absolute;
  top: -20%;
  width: 3px;
  height: 80px;
  background: linear-gradient(to bottom, rgba(255,255,255,0.8), transparent);
  border-radius: 50%;
  animation: meteor-fall linear infinite;
  opacity: 0;
}

.meteor-tail {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.3), transparent);
}

[data-theme="dark"] .meteor {
  background: linear-gradient(to bottom, rgba(255,255,255,0.9), rgba(255,255,255,0.4), transparent);
  box-shadow: 0 0 10px rgba(255,255,255,0.5);
}

[data-theme="light"] .meteor {
  background: linear-gradient(to bottom, rgba(150,150,150,0.6), rgba(150,150,150,0.2), transparent);
  opacity: 0.6;
}

@keyframes meteor-fall {
  0% {
    transform: translateY(-100px) rotate(45deg);
    opacity: 0;
  }
  5% {
    opacity: 1;
  }
  30% {
    opacity: 1;
  }
  100% {
    transform: translateY(120vh) rotate(45deg);
    opacity: 0;
  }
}
</style>
