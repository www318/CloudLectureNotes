import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/Login.vue'),
    meta: {
      title: '登录'
    }
  },
  {
    path: '/phone-bind',
    name: 'PhoneBind',
    component: () => import('../views/auth/PhoneBind.vue'),
    meta: {
      title: '绑定手机号',
      requireAuth: true
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/dashboard/Dashboard.vue'),
    meta: {
      title: '首页',
      requireAuth: true
    }
  },
  {
    path: '/user',
    component: () => import('../views/layout/UserLayout.vue'),
    redirect: '/user/dashboard',
    meta: {
      requireAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'UserDashboard',
        component: () => import('../views/user/UserDashboard.vue'),
        meta: {
          title: '用户首页'
        }
      },
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('../views/user/UserProfile.vue'),
        meta: {
          title: '个人资料'
        }
      },
      {
        path: 'courses',
        name: 'UserCourses',
        component: () => import('../views/user/UserCourses.vue'),
        meta: {
          title: '我的课程'
        }
      },
      {
        path: 'learning-record',
        name: 'UserLearningRecord',
        component: () => import('../views/user/UserLearningRecord.vue'),
        meta: {
          title: '学习记录'
        }
      }
    ]
  },
  {
    path: '/teacher',
    component: () => import('../views/layout/TeacherLayout.vue'),
    redirect: '/teacher/dashboard',
    meta: {
      requireAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'TeacherDashboard',
        component: () => import('../views/teacher/TeacherDashboard.vue'),
        meta: {
          title: '首页仪表盘'
        }
      },
      {
        path: 'lectures',
        name: 'TeacherLectures',
        component: () => import('../views/teacher/TeacherLectures.vue'),
        meta: {
          title: '我的讲义'
        }
      },
      {
        path: 'share',
        name: 'TeacherShare',
        component: () => import('../views/teacher/TeacherShare.vue'),
        meta: {
          title: '讲义分享'
        }
      },
      {
        path: 'analytics',
        name: 'TeacherAnalytics',
        component: () => import('../views/teacher/TeacherAnalytics.vue'),
        meta: {
          title: '学生数据'
        }
      },
      {
        path: 'profile',
        name: 'TeacherProfile',
        component: () => import('../views/teacher/TeacherProfile.vue'),
        meta: {
          title: '个人中心'
        }
      },
      {
        path: 'annotation',
        name: 'TeacherAnnotation',
        component: () => import('../views/teacher/TeacherAnnotation.vue'),
        meta: {
          title: '在线批注'
        }
      },
      {
        path: 'recycle',
        name: 'TeacherRecycle',
        component: () => import('../views/teacher/TeacherRecycle.vue'),
        meta: {
          title: '回收站'
        }
      }
    ]
  },
  {
    path: '/material',
    component: () => import('../views/layout/MaterialLayout.vue'),
    redirect: '/material/list',
    meta: {
      requireAuth: true
    },
    children: [
      {
        path: 'list',
        name: 'MaterialView',
        component: () => import('../views/material/MaterialView.vue'),
        meta: {
          title: '资料列表'
        }
      },
      {
        path: 'manage',
        name: 'MaterialManage',
        component: () => import('../views/material/MaterialManage.vue'),
        meta: {
          title: '资料管理'
        }
      }
    ]
  },
  {
    path: '/admin',
    component: () => import('../views/layout/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    meta: {
      requireAuth: true
    },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('../views/admin/AdminDashboard.vue'),
        meta: {
          title: '管理员首页'
        }
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('../views/admin/AdminUsers.vue'),
        meta: {
          title: '用户管理'
        }
      },
      {
        path: 'content',
        name: 'AdminContent',
        component: () => import('../views/admin/AdminContent.vue'),
        meta: {
          title: '内容治理'
        }
      },
      {
        path: 'departments',
        name: 'AdminDepartments',
        component: () => import('../views/admin/AdminDepartments.vue'),
        meta: {
          title: '班级与院系管理'
        }
      },
      {
        path: 'settings',
        name: 'AdminSettings',
        component: () => import('../views/admin/AdminSettings.vue'),
        meta: {
          title: '系统设置'
        }
      },
      {
        path: 'data-center',
        name: 'AdminDataCenter',
        component: () => import('../views/admin/AdminDataCenter.vue'),
        meta: {
          title: '数据中心'
        }
      },
      {
        path: 'audit-log',
        name: 'AdminAuditLog',
        component: () => import('../views/admin/AdminAuditLog.vue'),
        meta: {
          title: '操作日志'
        }
      }
    ]
  },
  { path: '/student',
    component: () => import('../views/layout/StudentLayout.vue'),
    redirect: '/student/lectures',
    meta: {
      requireAuth: true
    },
    children: [
      {
        path: 'lectures',
        name: 'StudentLectures',
        component: () => import('../views/student/Lectures.vue'),
        meta: {
          title: '讲义库'
        }
      },
      {
        path: 'favorites',
        name: 'StudentFavorites',
        component: () => import('../views/student/Favorites.vue'),
        meta: {
          title: '我的收藏'
        }
      },
      {
        path: 'recent',
        name: 'StudentRecent',
        component: () => import('../views/student/Recent.vue'),
        meta: {
          title: '最近浏览'
        }
      },

      {
        path: 'profile',
        name: 'StudentProfile',
        component: () => import('../views/student/Profile.vue'),
        meta: {
          title: '个人中心'
        }
      },
      {
        path: 'preview/:id',
        name: 'StudentPreview',
        component: () => import('../views/student/Preview.vue'),
        meta: {
          title: '讲义预览'
        }
      }
    ]
  },
  {
    path: '/course',
    component: () => import('../views/layout/CourseLayout.vue'),
    redirect: '/course/list',
    meta: {
      requireAuth: true
    },
    children: [
      {
        path: 'list',
        name: 'CourseList',
        component: () => import('../views/course/CourseList.vue'),
        meta: {
          title: '课程列表'
        }
      }
    ]
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('../views/common/NotFound.vue'),
    meta: {
      title: '页面不存在'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 路由前置守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 云讲义` : '云讲义'
  
  // 检查是否需要认证（包括父路由）
  const requiresAuth = to.matched.some(route => route.meta.requireAuth)
  
  if (requiresAuth) {
    const token = localStorage.getItem('token')
    if (token && token.trim() !== '') {
      next()
    } else {
      next({ path: '/login' })
    }
  } else {
    next()
  }
})

export default router