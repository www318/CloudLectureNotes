import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: () => import('../views/auth/Login.vue'),
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/auth/Register.vue'),
    },
    {
      path: '/teacher',
      component: () => import('../layout/Index.vue'),
      children: [
        {
          path: '',
          name: 'dashboard',
          redirect: '/teacher/home',
        },
        {
          path: 'home',
          name: 'teacher-home',
          component: () => import('../views/dashboard/Index.vue'),
        },
        {
          path: 'lectures',
          name: 'lectures',
          component: () => import('../views/lectures/List.vue'),
        },
        {
          path: 'share/:id?',
          name: 'share',
          component: () => import('../views/lectures/Share.vue'),
        },
        {
          path: 'annotate/:id?',
          name: 'annotate',
          component: () => import('../views/lectures/Annotate.vue'),
        },
        {
          path: 'editor/:id?',
          name: 'online-editor',
          component: () => import('../views/lectures/editor/OnlineEditor.vue'),
        },
        {
          path: 'student-data',
          name: 'student-data',
          component: () => import('../views/data/StudentStats.vue'),
        },
        {
          path: 'class-mgmt',
          name: 'class-mgmt',
          component: () => import('../views/data/ClassList.vue'),
        },
        {
          path: 'profile',
          name: 'teacher-profile',
          component: () => import('../views/profile/Index.vue'),
        },
        {
          path: 'messages',
          name: 'teacher-messages',
          component: () => import('../views/messages/Index.vue'),
        },
        {
          path: 'contacts',
          name: 'teacher-contacts',
          component: () => import('../views/contacts/Index.vue'),
        },
      ],
    },
    {
      path: '/admin',
      component: () => import('../layout/AdminLayout.vue'),
      children: [
        {
          path: '',
          redirect: '/admin/dashboard',
        },
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('../views/admin/dashboard/Index.vue'),
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('../views/admin/users/Index.vue'),
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: () => import('../views/admin/categories/Index.vue'),
        },
        {
          path: 'config',
          name: 'admin-config',
          component: () => import('../views/admin/config/Index.vue'),
        },
        {
          path: 'stats',
          name: 'admin-stats',
          component: () => import('../views/admin/stats/Index.vue'),
        },
        {
          path: 'maintenance',
          name: 'admin-maintenance',
          component: () => import('../views/admin/maintenance/Index.vue'),
        },
      ],
    },
    {
      path: '/student',
      component: () => import('../layout/student/StudentLayout.vue'),
      children: [
        {
          path: '',
          redirect: '/student/home',
        },
        {
          path: 'home',
          name: 'student-home',
          component: () => import('../views/student/Home.vue'),
        },
        {
          path: 'lectures',
          name: 'student-lectures',
          component: () => import('../views/student/lectures/Index.vue'),
        },
        {
          path: 'annotate/:id',
          name: 'student-annotate',
          component: () => import('../views/student/lectures/Annotate.vue'),
        },
        {
          path: 'favorites',
          name: 'student-favorites',
          component: () => import('../views/student/favorites/Index.vue'),
        },
        {
          path: 'history',
          name: 'student-history',
          component: () => import('../views/student/history/Index.vue'),
        },
        {
          path: 'profile',
          name: 'student-profile',
          component: () => import('../views/student/profile/Index.vue'),
        },
        {
          path: 'messages',
          name: 'student-messages',
          component: () => import('../views/student/messages/Index.vue'),
        },
      ],
    },
  ],
})

// 路由守卫：拦截未登录访问
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const whiteList = ['/', '/register'] // 登录和注册在白名单中

  if (token) {
    // 已登录：如果去登录页则重定向到首页，否则放行
    if (to.path === '/') {
      const role = localStorage.getItem('role')
      if (role === 'admin') next('/admin')
      else if (role === 'teacher') next('/teacher')
      else next('/student')
    } else {
      next()
    }
  } else {
    // 未登录：在白名单则放行，否则重定向到登录页
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next('/')
    }
  }
})

export default router
