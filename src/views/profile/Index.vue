<template>
  <div class="profile-container">
    <el-row :gutter="24">
      <!-- Left Column: Teacher Card -->
      <el-col :span="7">
        <el-card shadow="never" class="teacher-main-card">
          <div class="profile-header-bg"></div>
          <div class="user-avatar-section">
            <div class="avatar-container">
              <el-avatar :size="100" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher" />
              <div class="avatar-edit-badge"><el-icon><Camera /></el-icon></div>
            </div>
            <h2 class="user-display-name">李老师</h2>
            <p class="user-bio">计算机科学系 · 副教授</p>
            <div class="user-tags">
              <el-tag size="small" effect="plain" round>金牌讲师</el-tag>
              <el-tag size="small" type="success" effect="plain" round>全栈架构师</el-tag>
            </div>
          </div>

          <div class="stats-overview mt-32">
            <div class="stat-box">
              <span class="val">12</span>
              <span class="lab">发布讲义</span>
            </div>
            <el-divider direction="vertical" />
            <div class="stat-box">
              <span class="val">1.2k</span>
              <span class="lab">学生阅读</span>
            </div>
            <el-divider direction="vertical" />
            <div class="stat-box">
              <span class="val">428</span>
              <span class="lab">批注反馈</span>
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
              <el-icon class="arrow"><ArrowRight /></el-icon>
            </div>
          </div>

          <div class="storage-card mt-32">
            <div class="storage-info">
              <span>教师存储云</span>
              <span>2.8GB / 10GB</span>
            </div>
            <el-progress :percentage="28" :show-text="false" stroke-width="8" color="#67C23A" />
            <p class="storage-tip mt-8">当前空间充足，支持上传高清视频课件</p>
          </div>
        </el-card>
      </el-col>

      <!-- Right Column: Teacher Content -->
      <el-col :span="17">
        <el-card shadow="never" class="content-card">
          <!-- Info Section -->
          <div v-if="activeSection === 'info'" class="section-content animate-fade">
            <div class="section-header">
              <h3>教师个人资料</h3>
              <el-button type="primary" :icon="Edit" @click="isEditing = !isEditing">
                {{ isEditing ? '保存修改' : '编辑资料' }}
              </el-button>
            </div>
            
            <el-form label-position="top" class="mt-24 custom-form">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="真实姓名">
                    <el-input v-model="profileForm.name" :disabled="!isEditing" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="教工号">
                    <el-input v-model="profileForm.teacherId" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="研究方向">
                    <el-input v-model="profileForm.field" :disabled="!isEditing" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="电子邮箱">
                    <el-input v-model="profileForm.email" :disabled="!isEditing" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="个人名言">
                    <el-input 
                      v-model="profileForm.bio" 
                      type="textarea" 
                      :rows="3" 
                      :disabled="!isEditing"
                      placeholder="作为教师的座右铭..."
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-form>

            <div class="account-safety mt-40">
              <h4>账号安全</h4>
              <div class="safety-item">
                <div class="info">
                  <span class="label">登录密码</span>
                  <span class="desc">互联网账号建议定期更换密码，以保障账号安全。</span>
                </div>
                <el-button link type="primary">修改密码</el-button>
              </div>
            </div>
          </div>

          <!-- Uploads Section -->
          <div v-if="activeSection === 'uploads'" class="section-content animate-fade">
            <div class="section-header">
              <h3>我的上传记录</h3>
              <el-button type="primary" plain size="small" @click="$router.push('/teacher/lectures')">管理讲义</el-button>
            </div>
            <el-table :data="myUploads" class="mt-20">
              <el-table-column prop="title" label="讲义名称" min-width="200" />
              <el-table-column prop="time" label="上传时间" width="180" />
              <el-table-column prop="size" label="文件大小" width="100" />
              <el-table-column label="操作" width="120" align="right">
                <template #default>
                  <el-button link type="primary">预览</el-button>
                  <el-button link type="danger">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- History Section -->
          <div v-if="activeSection === 'history'" class="section-content animate-fade">
            <div class="section-header">
              <h3>近期教学动态</h3>
            </div>
            <div class="timeline-wrap mt-24">
              <el-timeline>
                <el-timeline-item
                  v-for="(activity, index) in history"
                  :key="index"
                  :timestamp="activity.timestamp"
                  :type="index === 0 ? 'primary' : 'info'"
                >
                  <div class="timeline-content">
                    {{ activity.content }}
                  </div>
                </el-timeline-item>
              </el-timeline>
            </div>
          </div>

          <!-- Security Section -->
          <div v-if="activeSection === 'security'" class="section-content animate-fade">
            <div class="section-header">
              <h3>账号安全</h3>
            </div>
            <div class="security-list mt-24">
              <div class="safety-item">
                <div class="info">
                  <span class="label">登录密码</span>
                  <span class="desc">定期更换密码有助于保护教学课件不被非法窃取。</span>
                </div>
                <el-button link type="primary">修改密码</el-button>
              </div>
              <el-divider />
              <div class="device-manage mt-24">
                <h4>已登录设备</h4>
                <el-table :data="loginDevices" size="small" class="mt-16">
                  <el-table-column prop="device" label="设备" />
                  <el-table-column prop="ip" label="IP" />
                  <el-table-column prop="location" label="地点" />
                  <el-table-column prop="time" label="最后活动" />
                  <el-table-column label="操作">
                    <template #default="{ row }">
                      <el-button v-if="!row.current" link type="danger">强行下线</el-button>
                      <el-tag v-else size="small">当前设备</el-tag>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>

          <!-- Storage Section -->
          <div v-if="activeSection === 'storage'" class="section-content animate-fade">
            <div class="section-header">
              <h3>存储中心</h3>
              <el-button type="primary" size="small">管理云盘</el-button>
            </div>
            <div class="storage-content mt-24">
              <div class="usage-summary">
                <div class="u-info">
                  <span class="u-title">云端存储使用率</span>
                  <span class="u-val">2.8GB / 10GB (28%)</span>
                </div>
                <div class="multi-progress">
                  <el-tooltip v-for="item in storageBreakdown" :key="item.name" :content="item.name">
                    <div class="p-seg" :style="{ width: (parseFloat(item.size)/10 * 100) + '%', background: item.color }"></div>
                  </el-tooltip>
                </div>
                <div class="usage-legend mt-20">
                  <div v-for="item in storageBreakdown" :key="item.name" class="l-item">
                    <span class="dot" :style="{ background: item.color }"></span>
                    <span>{{ item.name }}: {{ item.size }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Achievements Section -->
          <div v-if="activeSection === 'achievements'" class="section-content animate-fade">
            <div class="section-header">
              <h3>教师荣誉勋章</h3>
            </div>
            <div class="medal-grid mt-32">
              <div v-for="m in teacherMedals" :key="m.name" class="t-medal-card" :class="{ locked: !m.earned }">
                <div class="t-medal-icon" :style="{ background: m.earned ? m.color + '10' : '#f5f5f5' }">
                  <el-icon :size="32" :style="{ color: m.earned ? m.color : '#bfbfbf' }"><component :is="m.icon" /></el-icon>
                </div>
                <div class="t-m-name">{{ m.name }}</div>
                <div class="t-m-desc">{{ m.desc }}</div>
                <div class="t-m-date" v-if="m.earned">{{ m.date }} 获得</div>
              </div>
            </div>
          </div>

          <!-- Preferences Section -->
          <div v-if="activeSection === 'preferences'" class="section-content animate-fade">
            <div class="section-header">
              <h3>个性化设置</h3>
            </div>
            <el-form label-position="left" label-width="150px" class="mt-24">
              <el-form-item label="在线编辑自动保存">
                <el-switch v-model="pref.autoSave" />
              </el-form-item>
              <el-form-item label="公开教师主页">
                <el-switch v-model="pref.publicProfile" />
              </el-form-item>
              <el-form-item label="讲义更新邮件通知">
                <el-switch v-model="pref.emailNotify" />
              </el-form-item>
              <el-form-item label="学生批注即时提醒">
                <el-switch v-model="pref.annoNotify" />
              </el-form-item>
            </el-form>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, markRaw } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Camera, User, ArrowRight, Document, Setting,
  Edit, Lock, Collection, Timer, Monitor, Key, Cloudy,
  Download, Medal, Trophy, Star, Check, Delete, Close, FolderOpened
} from '@element-plus/icons-vue'
import * as UserAPI from '@/api/user'
import * as LectureAPI from '@/api/lecture'

const activeSection = ref('info')
const isEditing = ref(false)
const isLoading = ref(false)

const menuItems = [
  { key: 'info', label: '基本信息', icon: markRaw(User) },
  { key: 'security', label: '账号安全', icon: markRaw(Key) },
  { key: 'storage', label: '存储中心', icon: markRaw(Cloudy) },
  { key: 'uploads', label: '上传历史', icon: markRaw(Document) },
  { key: 'history', label: '操作动态', icon: markRaw(Timer) },
  { key: 'achievements', label: '荣誉勋章', icon: markRaw(Medal) },
  { key: 'preferences', label: '个性化设置', icon: markRaw(Setting) },
]

const profileForm = reactive({
  name: '',
  teacherId: '',
  field: '',
  email: '',
  bio: ''
})

interface UploadItem {
  title: string
  time: string
  size: string
}

interface HistoryItem {
  content: string
  timestamp: string
}

interface StorageItem {
  name: string
  size: string
  count: number
  color: string
}

interface MedalItem {
  name: string
  icon: any
  color: string
  desc: string
  earned: boolean
  date?: string
}

const myUploads = ref<UploadItem[]>([])
const history = ref<HistoryItem[]>([])
const loginDevices = ref<any[]>([])
const storageBreakdown = ref<StorageItem[]>([])
const teacherMedals = ref<MedalItem[]>([])

const pref = reactive({
  autoSave: true,
  publicProfile: true,
  emailNotify: true,
  annoNotify: true
})

onMounted(() => {
  fetchProfile()
  fetchUploads()
  fetchHistory()
  fetchDevices()
  fetchStorage()
  fetchMedals()
})

async function fetchProfile() {
  const res = await UserAPI.getUserProfile()
  Object.assign(profileForm, res.data)
}

async function handleSaveProfile() {
  if (!isEditing.value) {
    isEditing.value = true
    return
  }
  try {
    isLoading.value = true
    await UserAPI.updateUserProfile(profileForm)
    ElMessage.success('教师资料已更新')
    isEditing.value = false
  } finally {
    isLoading.value = false
  }
}

async function fetchUploads() {
  const res = await LectureAPI.getLectures({ type: 'mine' })
  myUploads.value = (res as any[]) || []
}

async function fetchHistory() {
  // 假设有一个动态 API
  // const res = await UserAPI.getActivities()
  // history.value = res.data || []
}

async function fetchDevices() {
  const res = await UserAPI.getLoginDevices()
  loginDevices.value = (res as any[]) || []
}

async function fetchStorage() {
  const res = await UserAPI.getStorageInfo()
  storageBreakdown.value = (res as any)?.breakdown || []
}

async function fetchMedals() {
  const res = await UserAPI.getMedals()
  teacherMedals.value = (res as any[]) || []
}
</script>

<style scoped>
.profile-container {
  padding-bottom: 60px;
}

.teacher-main-card {
  border-radius: 20px;
  border: none;
  overflow: hidden;
  position: relative;
}

.profile-header-bg {
  height: 120px;
  background: linear-gradient(135deg, #409eff 0%, #1d39c4 100%);
  opacity: 0.9;
}

.user-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: -50px;
  position: relative;
  z-index: 1;
}

.avatar-container {
  position: relative;
  cursor: pointer;
}
.avatar-container :deep(.el-avatar) {
  border: 4px solid #fff;
}
.avatar-edit-badge {
  position: absolute;
  bottom: 4px;
  right: 4px;
  background: #fff;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  color: #409eff;
}

.user-display-name { margin: 16px 0 4px; font-size: 24px; font-weight: bold; }
.user-bio { font-size: 13px; color: #8c8c8c; margin-bottom: 12px; }
.user-tags { display: flex; gap: 8px; }

.stats-overview {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f8f9fb;
  padding: 20px;
  border-radius: 16px;
}
.stat-box { display: flex; flex-direction: column; align-items: center; flex: 1; }
.stat-box .val { font-size: 20px; font-weight: bold; color: #262626; }
.stat-box .lab { font-size: 12px; color: #8c8c8c; margin-top: 4px; }

.profile-menu { display: flex; flex-direction: column; gap: 8px; }
.menu-item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; border-radius: 12px; cursor: pointer;
  transition: all 0.3s; color: #595959;
}
.menu-item:hover { background: #f0f2f5; }
.menu-item.active { background: #e6f7ff; color: #1890ff; font-weight: 600; }
.menu-item .arrow { margin-left: auto; font-size: 14px; opacity: 0.3; }

.storage-card {
  background: #f6ffed; padding: 20px; border-radius: 16px; border: 1px solid #d9f7be;
}
.storage-info { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; color: #52c41a; font-weight: 500; }
.storage-tip { font-size: 11px; color: #8c8c8c; }

/* Content Area */
.content-card { border-radius: 20px; border: none; min-height: 700px; padding: 12px; }
.section-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 20px; border-bottom: 1px solid #f0f0f0; }
.section-header h3 { margin: 0; font-size: 20px; color: #262626; }

.custom-form :deep(.el-form-item__label) { font-weight: 600; padding-bottom: 4px; }
.custom-form :deep(.el-input__wrapper) { background: #f8f9fb; box-shadow: none !important; border: 1px solid transparent; }
.custom-form :deep(.el-input__wrapper.is-focus) { background: #fff; border-color: #409eff; }

.safety-item { display: flex; justify-content: space-between; align-items: center; padding: 16px 0; }
.safety-item .info { display: flex; flex-direction: column; gap: 4px; }
.safety-item .label { font-weight: 600; color: #262626; }
.safety-item .desc { font-size: 13px; color: #8c8c8c; }

/* New Sections Styles */
.device-manage h4 { font-size: 15px; color: #595959; margin-bottom: 12px; }

.usage-summary { background: #f8f9fb; padding: 24px; border-radius: 16px; border: 1px solid #f0f2f5; }
.u-info { display: flex; justify-content: space-between; margin-bottom: 16px; font-weight: bold; }
.u-title { color: #595959; }
.u-val { color: #409eff; }
.multi-progress { height: 10px; background: #eee; border-radius: 5px; display: flex; overflow: hidden; }
.p-seg { height: 100%; }
.usage-legend { display: flex; gap: 24px; }
.l-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #8c8c8c; }
.l-item .dot { width: 8px; height: 8px; border-radius: 50%; }

.medal-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px; }
.t-medal-card { 
  background: #fff; border: 1px solid #f0f2f5; border-radius: 16px; padding: 20px;
  display: flex; flex-direction: column; align-items: center; text-align: center;
}
.t-medal-card.locked { opacity: 0.5; filter: grayscale(1); }
.t-medal-icon { width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
.t-m-name { font-weight: bold; color: #262626; margin-bottom: 4px; }
.t-m-desc { font-size: 12px; color: #8c8c8c; line-height: 1.4; margin-bottom: 8px; }
.t-m-date { font-size: 11px; color: #bfbfbf; }

.timeline-wrap { padding-left: 20px; }
.timeline-content { font-size: 14px; color: #434343; line-height: 1.6; }

.animate-fade { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.mt-32 { margin-top: 32px; }
.mt-40 { margin-top: 40px; }
.mt-8 { margin-top: 8px; }
.mt-20 { margin-top: 20px; }
</style>