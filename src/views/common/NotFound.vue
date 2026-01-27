<template>
  <div class="not-found-container">
    <div class="not-found-content">
      <h1 class="not-found-code">404</h1>
      <h2 class="not-found-title">页面不存在</h2>
      <p class="not-found-message">抱歉，您访问的页面不存在或已被删除</p>
      <div class="not-found-actions">
        <el-button type="primary" size="large" @click="goHome">
          <el-icon><component :is="HomeFilled" /></el-icon>
          返回首页
        </el-button>
        <el-button size="large" @click="goBack">
          <el-icon><component :is="ArrowLeft" /></el-icon>
          返回上一页
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { HomeFilled, ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()

// 返回首页
const goHome = () => {
  router.push('/dashboard')
}

// 返回上一页
const goBack = () => {
  router.go(-1)
}
</script>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.not-found-content {
  text-align: center;
  max-width: 600px;
  width: 100%;
}

.not-found-code {
  font-size: 120px;
  font-weight: bold;
  margin: 0;
  color: #409eff;
  text-shadow: 0 2px 12px rgba(64, 158, 255, 0.3);
}

.not-found-title {
  font-size: 32px;
  font-weight: bold;
  margin: 20px 0 12px;
  color: #303133;
}

.not-found-message {
  font-size: 16px;
  color: #606266;
  margin-bottom: 40px;
  line-height: 1.5;
}

.not-found-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .not-found-code {
    font-size: 80px;
  }
  
  .not-found-title {
    font-size: 24px;
  }
  
  .not-found-message {
    font-size: 14px;
  }
  
  .not-found-actions {
    flex-direction: column;
    align-items: center;
  }
}
</style>