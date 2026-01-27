<template>
  <el-breadcrumb separator="/" class="app-breadcrumb">
    <el-breadcrumb-item
      v-for="(item, index) in breadcrumbItems"
      :key="index"
      :to="item.path || undefined"
      class="breadcrumb-item"
    >
      <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
      <span>{{ item.label }}</span>
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup>
import { computed, watch, ref } from 'vue'
import { useRoute } from 'vue-router'
import { HomeFilled, Menu, Document, DocumentCopy, Picture, VideoCamera, Link } from '@element-plus/icons-vue'

const route = useRoute()
const breadcrumbItems = ref([])

// 路由映射关系
const routeMap = {
  '/dashboard': { label: '仪表盘', icon: HomeFilled },
  '/user-management': { label: '用户管理', icon: Menu },
  '/category-management': { label: '分类管理', icon: Menu },
  '/system-config': { label: '系统配置', icon: Menu },
  '/data-statistics': { label: '数据统计', icon: Menu },
  '/teacher-dashboard': { label: '教师仪表盘', icon: HomeFilled },
  '/lecture-list': { label: '讲义列表', icon: Document },
  '/upload-lecture': { label: '上传讲义', icon: Document },
  '/share-management': { label: '分享管理', icon: Document },
  '/annotation-editor': { label: '批注编辑器', icon: Document },
  '/student-data': { label: '学生数据', icon: Menu },
  '/student-dashboard': { label: '学生仪表盘', icon: HomeFilled },
  '/lecture-search': { label: '讲义搜索', icon: Document },
  '/lecture-detail': { label: '讲义详情', icon: Document },
  '/my-collections': { label: '我的收藏', icon: Document },
  '/my-annotations': { label: '我的批注', icon: Document },
  '/history': { label: '浏览历史', icon: Document },
  '/profile': { label: '个人中心', icon: Menu },
  '/material-view': { label: '讲义查看与编辑', icon: Document },
  '/course-list': { label: '课程列表', icon: Menu }
}

// 生成面包屑数据
const generateBreadcrumb = () => {
  const items = []
  const path = route.path
  
  // 处理根路径
  if (path === '/') {
    items.push({
      path: '/dashboard',
      label: '仪表盘',
      icon: HomeFilled
    })
    return items
  }
  
  // 分割路径
  const pathSegments = path.split('/').filter(segment => segment)
  let currentPath = ''
  
  // 添加首页
  items.push({
    path: '/dashboard',
    label: '首页',
    icon: HomeFilled
  })
  
  // 处理每个路径段
  for (const segment of pathSegments) {
    currentPath += `/${segment}`
    
    // 检查当前路径是否在路由映射中
    if (routeMap[currentPath]) {
      items.push({
        path: currentPath,
        label: routeMap[currentPath].label,
        icon: routeMap[currentPath].icon
      })
    } else if (currentPath.includes('/material-view/') || currentPath.includes('/lecture-detail/')) {
      // 处理带参数的路由
      const basePath = currentPath.split('/').slice(0, -1).join('/')
      if (routeMap[basePath]) {
        items.push({
          path: currentPath,
          label: routeMap[basePath].label,
          icon: routeMap[basePath].icon
        })
      }
    } else {
      // 处理未映射的路由
      items.push({
        label: segment.charAt(0).toUpperCase() + segment.slice(1),
        path: currentPath
      })
    }
  }
  
  return items
}

// 监听路由变化，更新面包屑
watch(
  () => route.path,
  () => {
    breadcrumbItems.value = generateBreadcrumb()
  },
  { immediate: true }
)
</script>

<style scoped>
.app-breadcrumb {
  font-size: 14px;
  color: #606266;
  display: flex;
  align-items: center;
}

.breadcrumb-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.breadcrumb-item:last-child {
  color: #409eff;
  font-weight: 500;
}
</style>