<template>
  <div class="profile-container">
    <el-row :gutter="24">
      <el-col :span="7">
        <el-card shadow="never" class="user-main-card">
          <div class="profile-header-bg"></div>
          <div class="user-avatar-section">
            <el-avatar :size="100" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Student" />
            <h2 class="user-display-name">{{ userInfo.name || '学生用户' }}</h2>
            <p class="user-bio">{{ userInfo.username }}</p>
          </div>

          <div class="stats-overview mt-32">
            <div class="stat-box">
              <span class="val">{{ progress.totalCourses || 0 }}</span>
              <span class="lab">已选课程</span>
            </div>
            <el-divider direction="vertical" />
            <div class="stat-box">
              <span class="val">{{ progress.averageGrade || 0 }}</span>
              <span class="lab">平均成绩</span>
            </div>
          </div>

          <div class="profile-menu mt-32">
            <div 
              v-for="item in menuItems" 
              :key="item.key" 
              class="menu-item"
              :class="{ active: activeSection === item.key }"
              @click="activeSection = item.key"
            >
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.label }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="17">
        <el-card shadow="never" class="content-card">
          <div v-if="activeSection === 'info'" class="section-content">
            <div class="section-header">
              <h3>个人资料</h3>
              <el-button type="primary" @click="saveProfile" :loading="saving">
                {{ isEditing ? '保存' : '编辑' }}
              </el-button>
            </div>
            
            <el-form label-position="top" class="mt-24">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="用户名">
                    <el-input v-model="profileForm.username" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="姓名">
                    <el-input v-model="profileForm.name" :disabled="!isEditing" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="角色">
                    <el-input v-model="profileForm.role" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="等级">
                    <el-input v-model="profileForm.level" disabled />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>
          </div>

          <div v-if="activeSection === 'stats'" class="section-content">
            <div class="section-header">
              <h3>学习统计</h3>
            </div>
            <div class="stats-grid mt-24">
              <el-row :gutter="20">
                <el-col :span="8">
                  <div class="stat-card">
                    <el-icon :size="32" color="#409eff"><Reading /></el-icon>
                    <span class="val">{{ progress.totalCourses || 0 }}</span>
                    <span class="label">已选课程</span>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="stat-card">
                    <el-icon :size="32" color="#67C23A"><CircleCheck /></el-icon>
                    <span class="val">{{ progress.completedCourses || 0 }}</span>
                    <span class="label">已完成</span>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div class="stat-card">
                    <el-icon :size="32" color="#E6A23C"><Star /></el-icon>
                    <span class="val">{{ progress.averageGrade || 0 }}</span>
                    <span class="label">平均成绩</span>
                  </div>
                </el-col>
              </el-row>
            </div>

            <div class="mt-32">
              <h4>我的成绩</h4>
              <el-table :data="grades" style="width: 100%" class="mt-16">
                <el-table-column prop="homeworkTitle" label="作业" />
                <el-table-column prop="courseName" label="课程" />
                <el-table-column prop="score" label="成绩">
                  <template #default="{ row }">
                    <el-tag :type="row.score >= 60 ? 'success' : 'danger'">{{ row.score }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="comment" label="评语" />
              </el-table>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, markRaw } from 'vue'
import { User, DataAnalysis, Setting, Reading, CircleCheck, Star } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import * as UserAPI from '@/api/user'

const activeSection = ref('info')
const isEditing = ref(false)
const saving = ref(false)

const userInfo = ref<any>({})
const profileForm = reactive({
  username: '',
  name: '',
  role: '',
  level: 1
})

const progress = ref<any>({})
const grades = ref<any[]>([])

const menuItems = [
  { key: 'info', label: '个人资料', icon: markRaw(User) },
  { key: 'stats', label: '学习统计', icon: markRaw(DataAnalysis) },
]

onMounted(async () => {
  await fetchProfile()
  await fetchProgress()
  await fetchGrades()
})

async function fetchProfile() {
  try {
    const res = await UserAPI.getUserProfile()
    userInfo.value = res as any
    profileForm.username = res.username || ''
    profileForm.name = res.name || ''
    profileForm.role = res.role || ''
    profileForm.level = res.level || 1
  } catch (error: any) {
    console.error('获取个人信息失败:', error)
  }
}

async function fetchProgress() {
  try {
    const res = await UserAPI.getStudentProgress()
    progress.value = (res as any) || {}
  } catch (error) {
    console.error('获取学习进度失败:', error)
  }
}

async function fetchGrades() {
  try {
    const res = await UserAPI.getMyGrades()
    grades.value = (res as any[]) || []
  } catch (error) {
    console.error('获取成绩失败:', error)
  }
}

async function saveProfile() {
  if (!isEditing.value) {
    isEditing.value = true
    return
  }
  
  try {
    saving.value = true
    await UserAPI.updateUserProfile({ name: profileForm.name })
    ElMessage.success('保存成功')
    isEditing.value = false
    fetchProfile()
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.profile-container { padding-bottom: 60px; }

.user-main-card { border-radius: 20px; border: none; overflow: hidden; }

.profile-header-bg { height: 100px; background: linear-gradient(135deg, #409eff 0%, #67C23A 100%); }

.user-avatar-section { display: flex; flex-direction: column; align-items: center; margin-top: -50px; }
.user-avatar-section .el-avatar { border: 4px solid #fff; }
.user-display-name { margin: 16px 0 4px; font-size: 24px; font-weight: bold; }
.user-bio { font-size: 13px; color: #8c8c8c; margin-bottom: 12px; }

.stats-overview { display: flex; justify-content: center; align-items: center; background: #f8f9fb; padding: 20px; border-radius: 16px; }
.stat-box { display: flex; flex-direction: column; align-items: center; flex: 1; }
.stat-box .val { font-size: 24px; font-weight: bold; color: #262626; }
.stat-box .lab { font-size: 12px; color: #8c8c8c; margin-top: 4px; }

.profile-menu { display: flex; flex-direction: column; gap: 8px; }
.menu-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; cursor: pointer; transition: all 0.3s; color: #595959; }
.menu-item:hover { background: #f0f2f5; }
.menu-item.active { background: #e6f7ff; color: #1890ff; font-weight: 600; }

.content-card { border-radius: 20px; border: none; min-height: 600px; padding: 24px; }
.section-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 20px; border-bottom: 1px solid #f0f0f0; margin-bottom: 24px; }
.section-header h3 { margin: 0; font-size: 20px; color: #262626; }

.stat-card { background: #f8f9fb; padding: 24px; border-radius: 16px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.stat-card .val { font-size: 28px; font-weight: bold; color: #262626; }
.stat-card .label { font-size: 13px; color: #8c8c8c; }

.mt-32 { margin-top: 32px; }
.mt-16 { margin-top: 16px; }
</style>
