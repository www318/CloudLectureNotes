<template>
  <div class="app-container">
    <!-- 根据当前布局类型渲染不同的布局组件 -->
    <transition name="fade" mode="out-in">
      <component :is="currentLayoutComponent" />
    </transition>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAppStore } from './store/modules/app'
import { useAuthStore } from './store/modules/auth'
import DefaultLayout from './layout/DefaultLayout.vue'
import SimpleLayout from './layout/SimpleLayout.vue'

const appStore = useAppStore()
const authStore = useAuthStore()

// 计算当前布局组件
const currentLayoutComponent = computed(() => {
  // 未登录时使用简单布局
  if (!authStore.isLoggedIn) {
    return SimpleLayout
  }
  
  const layout = appStore.currentLayout
  switch (layout) {
    case 'simple':
      return SimpleLayout
    default:
      return DefaultLayout
  }
})

// 初始化主题
onMounted(() => {
  appStore.initTheme()
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>