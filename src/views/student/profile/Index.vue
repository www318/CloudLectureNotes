<template>
  <div class="profile-container">
    <el-row :gutter="24">
      <!-- Left Column: User Profile & Summary -->
      <el-col :span="7">
        <el-card shadow="never" class="user-main-card">
          <div class="profile-header-bg"></div>
          <div class="user-avatar-section">
            <div class="avatar-container">
              <el-avatar :size="100" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Student" />
              <div class="avatar-edit-badge"><el-icon><Camera /></el-icon></div>
            </div>
            <h2 class="user-display-name">陈同学</h2>
            <p class="user-bio">计算机科学与技术 · 2025级1班</p>
            <div class="user-tags">
              <el-tag size="small" effect="plain" round>Java 达人</el-tag>
              <el-tag size="small" type="success" effect="plain" round>考研先锋</el-tag>
            </div>
          </div>

          <div class="stats-overview mt-32">
            <div class="stat-box">
              <span class="val">42</span>
              <span class="lab">阅读讲义</span>
            </div>
            <el-divider direction="vertical" />
            <div class="stat-box">
              <span class="val">156</span>
              <span class="lab">获得点赞</span>
            </div>
            <el-divider direction="vertical" />
            <div class="stat-box">
              <span class="val">89%</span>
              <span class="lab">超越同级</span>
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
              <span>云盘空间</span>
              <span>2.3GB / 5.0GB</span>
            </div>
            <el-progress :percentage="46" :show-text="false" stroke-width="8" color="#409eff" />
            <el-button type="primary" link size="small" class="mt-8">升级空间</el-button>
          </div>
        </el-card>

        <el-card shadow="never" class="achievement-card mt-24">
          <template #header>
            <div class="card-header">
              <span>荣誉成就</span>
              <el-button link>查看全部</el-button>
            </div>
          </template>
          <div class="medal-list">
            <el-tooltip v-for="m in medals" :key="m.name" :content="m.desc">
              <div class="medal-item" :class="{ locked: !m.earned }">
                <div class="medal-icon" :style="{ color: m.color }">
                  <el-icon :size="24"><component :is="m.icon" /></el-icon>
                </div>
                <span>{{ m.name }}</span>
              </div>
            </el-tooltip>
          </div>
        </el-card>
      </el-col>

      <!-- Right Column: Detail Content -->
      <el-col :span="17">
        <el-card shadow="never" class="content-card">
          <div v-if="activeSection === 'info'" class="section-content animate-fade">
            <div class="section-header">
              <h3>个人资料</h3>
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
                  <el-form-item label="学号">
                    <el-input v-model="profileForm.studentId" disabled />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="电子邮箱">
                    <el-input v-model="profileForm.email" :disabled="!isEditing" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="手机号码">
                    <el-input v-model="profileForm.phone" :disabled="!isEditing" />
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="个人简介">
                    <el-input 
                      v-model="profileForm.bio" 
                      type="textarea" 
                      :rows="3" 
                      :disabled="!isEditing"
                      placeholder="介绍一下你自己..."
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
              <el-divider />
              <div class="safety-item">
                <div class="info">
                  <span class="label">第三方账号绑定</span>
                  <span class="desc">当前已绑定：微信 (已实名)</span>
                </div>
                <el-button link type="primary">解绑/更换</el-button>
              </div>
            </div>
          </div>

          <div v-if="activeSection === 'stats'" class="section-content animate-fade">
            <div class="section-header">
              <h3>学习统计</h3>
              <el-radio-group v-model="statsRange" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
              </el-radio-group>
            </div>
            
            <div class="stats-grid mt-24">
              <div class="radar-placeholder">
                <div class="placeholder-content">
                  <el-icon :size="48" color="#409eff"><DataAnalysis /></el-icon>
                  <p>能力雷达图正在生成...</p>
                  <div class="mock-radar">
                    <div class="radar-line" v-for="i in 5" :key="i" :style="{ opacity: 0.1 * i }"></div>
                  </div>
                </div>
              </div>
              
              <div class="stats-cards">
                <div class="mini-stat-card">
                  <span class="label">专注学习时长</span>
                  <span class="val">128.5 <small>小时</small></span>
                  <el-tag size="small" type="success">+12.4% ↑</el-tag>
                </div>
                <div class="mini-stat-card">
                  <span class="label">笔记批注产出</span>
                  <span class="val">456 <small>条</small></span>
                  <el-tag size="small" type="primary">+5.2% ↑</el-tag>
                </div>
              </div>
            </div>

            <div class="learning-heatmap mt-40">
              <h4>学习活跃度日历</h4>
              <div class="heatmap-container">
                <div v-for="i in 50" :key="i" class="heatmap-cell" :style="{ backgroundColor: getHeatColor(i) }"></div>
              </div>
              <div class="heatmap-legend">
                <span>少</span>
                <div class="legend-cell" v-for="c in 4" :key="c" :style="{ backgroundColor: getHeatColorByLevel(c) }"></div>
                <span>多</span>
              </div>
            </div>
          </div>

          <div v-if="activeSection === 'preferences'" class="section-content animate-fade">
            <div class="section-header">
              <h3>个性化设置</h3>
            </div>
            <el-form label-position="left" label-width="120px" class="mt-24">
              <el-form-item label="夜间模式">
                <el-switch v-model="pref.darkMode" />
              </el-form-item>
              <el-form-item label="邮件通知">
                <el-switch v-model="pref.emailNotify" />
              </el-form-item>
              <el-form-item label="阅读页批注默认显示">
                <el-switch v-model="pref.showAnnoDefault" />
              </el-form-item>
              <el-form-item label="默认讲义排序">
                <el-select v-model="pref.defaultSort" style="width: 200px">
                  <el-option label="按最后更新时间" value="update" />
                  <el-option label="按标题字母" value="title" />
                  <el-option label="按使用频率" value="freq" />
                </el-select>
              </el-form-item>
            </el-form>
          </div>

          <!-- New Section: Security -->
          <div v-if="activeSection === 'security'" class="section-content animate-fade">
            <div class="section-header">
              <h3>账号安全</h3>
            </div>
            <div class="security-list mt-24">
              <div class="security-group">
                <h4>基本保护</h4>
                <div class="safety-item">
                  <div class="info">
                    <span class="label">登录密码</span>
                    <span class="desc">安全性：强 (上次修改：3个月前)</span>
                  </div>
                  <el-button link type="primary">修改密码</el-button>
                </div>
                <el-divider />
                <div class="safety-item">
                  <div class="info">
                    <span class="label">手机绑定</span>
                    <span class="desc">已绑定：138****1234</span>
                  </div>
                  <el-button link type="primary">更换绑定</el-button>
                </div>
              </div>

              <div class="security-group mt-32">
                <h4>登录设备管理</h4>
                <el-table :data="loginDevices" size="small" border class="mt-16">
                  <el-table-column prop="device" label="设备名称" width="150">
                    <template #default="{ row }">
                      <div class="device-cell">
                        <el-icon class="mr-8"><Monitor /></el-icon>
                        <span>{{ row.device }}</span>
                        <el-tag v-if="row.current" size="small" class="ml-8">当前</el-tag>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="browser" label="浏览器" width="100" />
                  <el-table-column prop="ip" label="IP 地址" width="130" />
                  <el-table-column prop="location" label="位置" width="100" />
                  <el-table-column prop="time" label="最后活动时间" />
                  <el-table-column label="操作" width="100">
                    <template #default="{ row }">
                      <el-button v-if="!row.current" link type="danger">下线</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>

          <!-- New Section: Storage -->
          <div v-if="activeSection === 'storage'" class="section-content animate-fade">
            <div class="section-header">
              <h3>存储管理</h3>
              <el-button type="primary" size="small">扩容申请</el-button>
            </div>
            <div class="storage-dashboard mt-24">
              <div class="storage-usage-card">
                <div class="usage-header">
                  <span class="usage-title">空间使用详情</span>
                  <span class="usage-val">已用 2.3GB / 总计 5.0GB</span>
                </div>
                <div class="storage-bar-stack">
                  <el-tooltip v-for="item in storageBreakdown" :key="item.name" :content="item.name + ': ' + item.size">
                    <div 
                      class="bar-segment" 
                      :style="{ width: (parseFloat(item.size) / 5 * 100) + '%', backgroundColor: item.color }"
                    ></div>
                  </el-tooltip>
                </div>
                <div class="usage-legend mt-16">
                  <div v-for="item in storageBreakdown" :key="item.name" class="legend-item">
                    <span class="dot" :style="{ backgroundColor: item.color }"></span>
                    <span class="name">{{ item.name }} ({{ item.count }})</span>
                    <span class="size">{{ item.size }}</span>
                  </div>
                </div>
              </div>

              <div class="storage-actions mt-32">
                <h4>深度清理建议</h4>
                <div class="cleanup-item mt-16">
                  <el-icon :size="24" color="#909399"><Delete /></el-icon>
                  <div class="cleanup-info">
                    <div class="c-title">历史版本快照</div>
                    <div class="c-desc">清理超过 30 天的讲义历史版本，可释放约 150MB 空间。</div>
                  </div>
                  <el-button type="primary" plain size="small">立即清理</el-button>
                </div>
              </div>
            </div>
          </div>

          <!-- New Section: Downloads -->
          <div v-if="activeSection === 'downloads'" class="section-content animate-fade">
            <div class="section-header">
              <h3>下载中心</h3>
              <el-button link type="primary">清除已完成记录</el-button>
            </div>
            <div class="download-list mt-24">
              <div v-for="(task, idx) in downloadTasks" :key="idx" class="download-task-item">
                <div class="task-info">
                  <el-icon :size="20" color="#409eff" class="mr-12"><Document /></el-icon>
                  <div class="task-meta">
                    <div class="task-name">{{ task.name }}</div>
                    <div class="task-sub">{{ task.size }} · {{ task.time }}</div>
                  </div>
                </div>
                <div class="task-ctrl">
                  <template v-if="task.status === 'downloading'">
                    <el-progress :percentage="task.progress" style="width: 150px" />
                    <el-button link :icon="Close" class="ml-12" />
                  </template>
                  <template v-else>
                    <el-tag type="success" size="small">已完成</el-tag>
                    <el-button link :icon="FolderOpened" class="ml-12" />
                    <el-button link type="danger" :icon="Delete" />
                  </template>
                </div>
              </div>
            </div>
          </div>

          <!-- New Section: Achievements -->
          <div v-if="activeSection === 'achievements'" class="section-content animate-fade">
            <div class="section-header">
              <h3>荣誉勋章墙</h3>
              <div class="level-info">
                <span class="lv-tag">LV.4</span>
                <span class="lv-name">知识探索者</span>
              </div>
            </div>
            <div class="medal-wall mt-32">
              <div 
                v-for="m in medals" 
                :key="m.name" 
                class="medal-wall-item" 
                :class="{ locked: !m.earned }"
              >
                <div class="medal-hex" :style="{ backgroundColor: m.earned ? m.color + '15' : '#f5f5f5' }">
                  <el-icon :size="40" :style="{ color: m.earned ? m.color : '#bfbfbf' }">
                    <component :is="m.icon" />
                  </el-icon>
                </div>
                <div class="m-name">{{ m.name }}</div>
                <div class="m-desc">{{ m.desc }}</div>
                <div class="m-date" v-if="m.earned">{{ m.date }} 获得</div>
                <div class="m-progress" v-else>
                  <el-progress :percentage="45" :show-text="false" />
                  <span class="prog-text">进度 45/100</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Camera, User, ArrowRight, DataAnalysis, Setting,
  Edit, Lock, Medal, Trophy, Star, Message, 
  ChatDotRound, FolderOpened, Monitor, Key, Cloudy,
  Download, Delete, Check, Timer, CircleCheck, Search,
  Close, Document, Right
} from '@element-plus/icons-vue'
import * as UserAPI from '@/api/user'
import * as LectureAPI from '@/api/lecture'

const activeSection = ref('info')
const statsRange = ref('week')
const isEditing = ref(false)
const isLoading = ref(false)

const menuItems = [
  { key: 'info', label: '个人资料', icon: User },
  { key: 'security', label: '账号安全', icon: Key },
  { key: 'storage', label: '存储管理', icon: Cloudy },
  { key: 'stats', label: '学习统计', icon: DataAnalysis },
  { key: 'downloads', label: '下载中心', icon: Download },
  { key: 'achievements', label: '荣誉勋章', icon: Medal },
  { key: 'preferences', label: '个性化设置', icon: Setting },
]

const profileForm = reactive({
  name: '',
  studentId: '',
  email: '',
  phone: '',
  bio: ''
})

const pref = reactive({
  darkMode: false,
  emailNotify: true,
  showAnnoDefault: true,
  defaultSort: 'update'
})

interface Medal {
  name: string
  icon: any
  color: string
  desc: string
  earned: boolean
  date?: string
}

interface StorageItem {
  name: string
  size: string
  count: number
  color: string
}

interface Device {
  id: string
  device: string
  browser: string
  ip: string
  location: string
  time: string
  current: boolean
}

interface DownloadTask {
  name: string
  size: string
  progress: number
  status: string
  time: string
}

const medals = ref<Medal[]>([])
const loginDevices = ref<Device[]>([])
const storageBreakdown = ref<StorageItem[]>([])
const downloadTasks = ref<DownloadTask[]>([])

// 加载初始数据
onMounted(async () => {
  fetchProfile()
  fetchMedals()
  fetchDevices()
  fetchStorage()
  fetchDownloads()
})

async function fetchProfile() {
  try {
    const res = await UserAPI.getUserProfile()
    Object.assign(profileForm, res.data)
  } catch (err) {
    // 处理错误（request.ts 中已处理消息提示）
  }
}

async function handleSaveProfile() {
  if (!isEditing.value) {
    isEditing.value = true
    return
  }
  
  try {
    isLoading.value = true
    await UserAPI.updateUserProfile(profileForm)
    ElMessage.success('个人资料已更新')
    isEditing.value = false
  } finally {
    isLoading.value = false
  }
}

async function fetchMedals() {
  const res = await UserAPI.getMedals()
  medals.value = res.data || []
}

async function fetchDevices() {
  const res = await UserAPI.getLoginDevices()
  loginDevices.value = res.data || []
}

async function handleLogoutDevice(id: string) {
  await UserAPI.logoutDevice(id)
  ElMessage.success('已强制该设备下线')
  fetchDevices()
}

async function fetchStorage() {
  const res = await UserAPI.getStorageInfo()
  storageBreakdown.value = res.data.breakdown || []
}

async function fetchDownloads() {
  const res = await LectureAPI.getDownloadTasks()
  downloadTasks.value = res.data || []
}

watch(statsRange, (val) => {
  fetchStats(val)
})

async function fetchStats(range: string) {
  // 调用 UserAPI.getLearningStats(range) 更新图表数据
}

const getHeatColor = (i: number) => {
  const level = Math.floor(Math.random() * 4)
  return getHeatColorByLevel(level)
}

const getHeatColorByLevel = (level: number) => {
  const colors = ['#ebedf0', '#9be9a8', '#40c463', '#216e39']
  return colors[level]
}
</script>

<style scoped>
.profile-container {
  padding-bottom: 60px;
}

.user-main-card {
  border-radius: 20px;
  border: none;
  overflow: hidden;
  position: relative;
}

.profile-header-bg {
  height: 120px;
  background: linear-gradient(135deg, #409eff 0%, #67C23A 100%);
  opacity: 0.8;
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
  background: #f0f7ff; padding: 20px; border-radius: 16px;
}
.storage-info { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; color: #409eff; font-weight: 500; }

.achievement-card { border-radius: 20px; border: none; }
.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: bold; }
.medal-list { display: flex; gap: 16px; justify-content: space-around; padding: 10px 0; }
.medal-item { 
  display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: 12px; 
  cursor: help; transition: transform 0.3s;
}
.medal-item:hover { transform: translateY(-5px); }
.medal-item.locked { filter: grayscale(1); opacity: 0.5; }
.medal-icon {
  width: 48px; height: 48px; border-radius: 50%; background: #f5f5f5;
  display: flex; align-items: center; justify-content: center;
}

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

/* Security Section */
.device-cell { display: flex; align-items: center; }
.security-group h4 { margin: 0 0 16px 0; color: #262626; border-left: 4px solid #409eff; padding-left: 12px; }

/* Storage Section */
.storage-dashboard { background: #fff; }
.storage-usage-card { background: #f8f9fb; padding: 24px; border-radius: 16px; border: 1px solid #f0f2f5; }
.usage-header { display: flex; justify-content: space-between; margin-bottom: 16px; }
.usage-title { font-weight: bold; color: #595959; }
.usage-val { color: #409eff; font-weight: bold; }

.storage-bar-stack { height: 12px; background: #eef0f2; border-radius: 6px; display: flex; overflow: hidden; }
.bar-segment { height: 100%; transition: width 0.3s; }

.usage-legend { display: flex; gap: 24px; flex-wrap: wrap; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 12px; }
.legend-item .dot { width: 8px; height: 8px; border-radius: 50%; }
.legend-item .name { color: #8c8c8c; }
.legend-item .size { color: #262626; font-weight: 600; }

.cleanup-item {
  display: flex; align-items: center; gap: 16px; padding: 16px;
  background: #fdf6ec; border: 1px solid #faecd8; border-radius: 12px;
}
.cleanup-info { flex: 1; }
.c-title { font-weight: bold; font-size: 14px; color: #e6a23c; margin-bottom: 4px; }
.c-desc { font-size: 12px; color: #8c8c8c; }

/* Downloads Section */
.download-task-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px; border-bottom: 1px solid #f0f2f5;
}
.task-info { display: flex; align-items: center; }
.task-name { font-weight: 600; color: #262626; margin-bottom: 4px; }
.task-sub { font-size: 12px; color: #bfbfbf; }
.task-ctrl { display: flex; align-items: center; gap: 12px; }

/* Achievements Section */
.level-info { display: flex; align-items: center; gap: 12px; }
.lv-tag { background: #409eff; color: #fff; padding: 2px 10px; border-radius: 4px; font-weight: bold; font-size: 14px; }
.lv-name { color: #8c8c8c; font-size: 14px; }

.medal-wall {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 24px;
}
.medal-wall-item {
  background: #fff; border: 1px solid #f0f2f5; border-radius: 16px; padding: 24px;
  display: flex; flex-direction: column; align-items: center; text-align: center;
  transition: all 0.3s;
}
.medal-wall-item:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
.medal-wall-item.locked { opacity: 0.7; }

.medal-hex {
  width: 80px; height: 80px; border-radius: 20px; display: flex; align-items: center;
  justify-content: center; margin-bottom: 16px; transform: rotate(45deg);
}
.medal-hex .el-icon { transform: rotate(-45deg); }

.m-name { font-weight: bold; font-size: 16px; color: #262626; margin-bottom: 8px; }
.m-desc { font-size: 12px; color: #8c8c8c; line-height: 1.4; margin-bottom: 12px; flex: 1; }
.m-date { font-size: 11px; color: #bfbfbf; }
.m-progress { width: 100%; }
.prog-text { font-size: 11px; color: #409eff; margin-top: 4px; display: block; }

/* Stats Styles */
.stats-grid { display: flex; gap: 40px; }
.radar-placeholder {
  flex: 1; height: 300px; background: #f8f9fb; border-radius: 20px;
  display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden;
}
.placeholder-content { text-align: center; color: #bfbfbf; z-index: 1; }
.mock-radar { position: absolute; top: 0; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: center; }
.radar-line { border: 1px solid #409eff; border-radius: 50%; position: absolute; }
.radar-line:nth-child(1) { width: 50px; height: 50px; }
.radar-line:nth-child(2) { width: 100px; height: 100px; }
.radar-line:nth-child(3) { width: 150px; height: 150px; }
.radar-line:nth-child(4) { width: 200px; height: 200px; }
.radar-line:nth-child(5) { width: 250px; height: 250px; }

.stats-cards { width: 200px; display: flex; flex-direction: column; gap: 16px; }
.mini-stat-card {
  background: #fff; border: 1px solid #f0f0f0; padding: 20px; border-radius: 16px;
  display: flex; flex-direction: column; gap: 8px;
}
.mini-stat-card .label { font-size: 13px; color: #8c8c8c; }
.mini-stat-card .val { font-size: 24px; font-weight: bold; color: #262626; }
.mini-stat-card small { font-size: 12px; font-weight: normal; color: #bfbfbf; }

.heatmap-container {
  display: grid; grid-template-columns: repeat(25, 1fr); gap: 4px; margin: 16px 0;
}
.heatmap-cell { width: 10px; height: 10px; border-radius: 2px; }
.heatmap-legend { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #bfbfbf; }
.legend-cell { width: 10px; height: 10px; border-radius: 2px; }

.animate-fade { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

.mt-32 { margin-top: 32px; }
.mt-40 { margin-top: 40px; }
.mt-8 { margin-top: 8px; }
</style>