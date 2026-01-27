<template>
  <div class="course-list">
    <el-card class="courses-card">
      <template #header>
        <div class="card-header">
          <span>课程列表</span>
          <el-input
            v-model="searchQuery"
            placeholder="搜索课程名称"
            style="width: 300px"
            prefix-icon="Search"
          />
        </div>
      </template>
      <div class="courses-content">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="course in courses" :key="course.id">
            <el-card class="course-card">
              <div class="course-info">
                <div class="course-cover">
                  <img :src="course.cover" alt="课程封面" class="cover-image">
                </div>
                <div class="course-details">
                  <div class="course-title">{{ course.title }}</div>
                  <div class="course-teacher">{{ course.teacher }}</div>
                  <div class="course-stats">
                    <span class="course-stat-item">
                      <el-icon><UserFilled /></el-icon>
                      {{ course.students }} 人学习
                    </span>
                    <span class="course-stat-item">
                      <el-icon><Clock /></el-icon>
                      {{ course.duration }} 小时
                    </span>
                  </div>
                  <div class="course-price">
                    <span v-if="course.price === 0" class="free-price">免费</span>
                    <span v-else class="paid-price">¥{{ course.price }}</span>
                  </div>
                  <el-button type="primary" class="course-btn">立即报名</el-button>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        <div class="pagination-section">
          <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalCourses"
            :page-size="pageSize"
            :current-page="currentPage"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { UserFilled, Clock, Search } from '@element-plus/icons-vue'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 检查登录状态
const checkLoginStatus = () => {
  if (!authStore.isLoggedIn) {
    // 如果未登录，重定向到登录页面
    router.push('/login')
    return false
  }
  return true
}

// 模拟课程数据
const courses = ref([
  {
    id: 1,
    title: '高等数学',
    teacher: '张老师',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=math%20course%20cover%20with%20calculus%20symbols%20and%20formulas&image_size=landscape_4_3',
    students: 1200,
    duration: 48,
    price: 0
  },
  {
    id: 2,
    title: '大学物理',
    teacher: '李老师',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=physics%20course%20cover%20with%20scientific%20equipment%20and%20formulas&image_size=landscape_4_3',
    students: 980,
    duration: 40,
    price: 0
  },
  {
    id: 3,
    title: '计算机基础',
    teacher: '王老师',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=computer%20science%20course%20cover%20with%20coding%20and%20technology&image_size=landscape_4_3',
    students: 1500,
    duration: 36,
    price: 0
  },
  {
    id: 4,
    title: '英语四级',
    teacher: '刘老师',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=english%20course%20cover%20with%20language%20learning%20elements&image_size=landscape_4_3',
    students: 2000,
    duration: 42,
    price: 0
  },
  {
    id: 5,
    title: '线性代数',
    teacher: '赵老师',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=linear%20algebra%20course%20cover%20with%20matrices%20and%20vectors&image_size=landscape_4_3',
    students: 850,
    duration: 32,
    price: 0
  },
  {
    id: 6,
    title: '概率论与数理统计',
    teacher: '钱老师',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=probability%20and%20statistics%20course%20cover%20with%20data%20visualization&image_size=landscape_4_3',
    students: 920,
    duration: 38,
    price: 0
  }
])

// 搜索查询
const searchQuery = ref('')

// 分页数据
const totalCourses = ref(100)
const pageSize = ref(12)
const currentPage = ref(1)

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 组件挂载时检查登录状态
onMounted(() => {
  checkLoginStatus()
})
</script>

<style scoped>
.course-list {
  padding: 20px 0;
}

.courses-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.courses-content {
  padding: 20px;
}

.course-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
}

.course-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.course-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.course-cover {
  width: 100%;
  height: 160px;
  overflow: hidden;
  border-radius: 8px;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.course-card:hover .cover-image {
  transform: scale(1.05);
}

.course-details {
  flex: 1;
}

.course-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.course-teacher {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.course-stats {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
  margin-bottom: 16px;
}

.course-stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.course-price {
  margin-bottom: 16px;
}

.free-price {
  font-size: 16px;
  font-weight: 600;
  color: #52c41a;
}

.paid-price {
  font-size: 16px;
  font-weight: 600;
  color: #ff4d4f;
}

.course-btn {
  width: 100%;
  border-radius: 8px;
}

.pagination-section {
  margin-top: 30px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .courses-content {
    padding: 10px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .card-header .el-input {
    width: 100% !important;
  }
  
  .course-cover {
    height: 120px;
  }
  
  .pagination-section {
    justify-content: center;
  }
}
</style>