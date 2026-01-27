// 路由守卫配置
import { useAuthStore } from '../store/modules/auth'
import { useAppStore } from '../store/modules/app'

// 页面标题守卫
export const titleGuard = (to) => {
  // 设置页面标题
  document.title = `${to.meta.title || '云讲义平台'} - 云讲义平台`
}

// 登录验证守卫
export const authGuard = (to, from, next) => {
  const authStore = useAuthStore()
  const isLoggedIn = authStore.isLoggedIn
  
  // 检查是否需要认证（包括父路由）
  const requiresAuth = to.matched.some(route => route.meta.requireAuth)
  
  // 如果路由需要认证但未登录，重定向到登录页
  if (requiresAuth && !isLoggedIn) {
    next('/login')
    return false
  }
  
  // 如果已登录访问登录页，重定向到首页
  if (to.path === '/login' && isLoggedIn) {
    next('/dashboard')
    return false
  }
  
  return true
}

// 权限验证守卫
export const permissionGuard = (to, from, next) => {
  const authStore = useAuthStore()
  const userInfo = authStore.userInfo
  
  // 如果路由不需要角色验证，直接通过
  if (!to.meta.role) {
    return true
  }
  
  // 如果未登录，跳过权限验证（登录验证会处理）
  if (!userInfo) {
    return true
  }
  
  const userRole = userInfo.role
  const requiredRoles = to.meta.role
  
  // 检查用户角色是否符合要求
  if (Array.isArray(requiredRoles)) {
    // 支持多角色
    if (!requiredRoles.includes(userRole)) {
      next('/404')
      return false
    }
  } else {
    // 单角色
    if (requiredRoles !== userRole) {
      next('/404')
      return false
    }
  }
  
  return true
}

// 布局切换守卫
export const layoutGuard = (to) => {
  const appStore = useAppStore()
  // 设置当前布局类型
  appStore.setCurrentLayout(to.meta.layout || 'default')
}

// 完整的路由守卫
export const setupRouterGuards = (router) => {
  router.beforeEach((to, from, next) => {
    // 设置页面标题
    titleGuard(to)
    
    // 登录验证
    if (!authGuard(to, from, next)) {
      return
    }
    
    // 权限验证
    if (!permissionGuard(to, from, next)) {
      return
    }
    
    // 布局切换
    layoutGuard(to)
    
    // 继续导航
    next()
  })
  
  // 路由后置守卫
  router.afterEach(() => {
    // 可以在这里添加页面加载完成后的操作
  })
}