<template>
  <div class="default-layout">
    <!-- 侧边栏 -->
    <Sidebar />
    
    <!-- 主内容区域 -->
    <div class="main-container">
      <!-- 顶部导航 -->
      <Header />
      
      <!-- 页面内容 -->
      <main class="page-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useAppStore } from '../store/modules/app'
import Header from '../components/layout/Header.vue'
import Sidebar from '../components/layout/Sidebar.vue'

const appStore = useAppStore()

// 计算属性
const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)
</script>

<style scoped>
.default-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.main-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  margin-left: 220px;
  transition: margin-left 0.3s ease;
}

.default-layout:has(.collapsed) .main-container {
  margin-left: 56px;
}

/* 页面内容区域 */
.page-content {
  padding: 20px;
  flex: 1;
  overflow-y: auto;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .main-container {
    margin-left: 0;
  }
  
  .page-content {
    padding: 10px;
  }
}
</style>