<template>
  <div class="student-home">
    <!-- Welcome Header -->
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1>学海拾贝 · 荣誉榜单</h1>
        <p>记录每一份勤奋，见证每一次成长。今日已有 {{ overview.activeUsers }} 位同学在云讲义开启学习。</p>
      </div>
      <div class="banner-stats">
        <div class="stat-item">
          <span class="val">{{ overview.maxStudyHours }}h</span>
          <span class="lab">今日最长学习</span>
        </div>
        <el-divider direction="vertical" />
        <div class="stat-item">
          <span class="val">{{ overview.newAnnotations }}</span>
          <span class="lab">新增深度批注</span>
        </div>
      </div>
    </div>

    <!-- Personal Stats Row -->
    <el-row :gutter="24" class="mt-24">
      <el-col :span="16">
        <el-card shadow="never" class="personal-stats-card">
          <div class="card-header">
            <span class="title">我的学习周报</span>
            <el-button link type="primary">详细分析</el-button>
          </div>
          <div class="stats-content">
            <div class="stats-left">
              <div class="main-stat">
                <span class="num">{{ overview.myWeeklyHours }}</span>
                <span class="unit">小时</span>
                <p>本周学习时长</p>
              </div>
              <div class="sub-stats">
                <div class="sub-item">
                  <el-icon color="#67C23A"><CircleCheck /></el-icon>
                  <span>击败了 {{ overview.rankingPercent }}% 的同学</span>
                </div>
                <div class="sub-item">
                  <el-icon color="#409EFF"><Star /></el-icon>
                  <span>获得 {{ overview.newMedals }} 枚新勋章</span>
                </div>
              </div>
            </div>
            <div class="stats-right">
              <div ref="weekChartRef" class="week-chart"></div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <div class="quick-go-card highlight" v-if="todayTask">
          <div class="badge">今日任务</div>
          <h3>继续阅读</h3>
          <p>{{ todayTask.title }} {{ todayTask.target }}</p>
          <div class="progress-info">
            <el-progress :percentage="todayTask.progress" />
          </div>
          <el-button type="primary" size="large" block @click="$router.push('/student/annotate/' + todayTask.id)">
            立即继续学习
          </el-button>
        </div>
      </el-col>
    </el-row>

    <!-- Leaderboard Grid -->
    <div class="ranking-grid mt-24">
      <el-row :gutter="24">
        <!-- 1. Learning Hours Ranking -->
        <el-col :span="8">
          <el-card shadow="never" class="ranking-card">
            <template #header>
              <div class="card-header">
                <el-icon color="#E6A23C"><Timer /></el-icon>
                <span class="title">学习时长周榜</span>
                <el-button link type="primary">查看更多</el-button>
              </div>
            </template>
            <div class="rank-list">
              <div v-for="(item, index) in studyRank" :key="item.name" class="rank-item" :class="'top-' + (index + 1)">
                <div class="rank-num">
                  <el-icon v-if="index < 3"><Trophy /></el-icon>
                  <span v-else>{{ index + 1 }}</span>
                </div>
                <el-avatar :size="32" :src="item.avatar" />
                <div class="info">
                  <div class="name">{{ item.name }}</div>
                  <div class="meta">{{ item.class }}</div>
                </div>
                <div class="value">{{ item.value }}h</div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 2. Popular Lectures Ranking -->
        <el-col :span="8">
          <el-card shadow="never" class="ranking-card">
            <template #header>
              <div class="card-header">
                <el-icon color="#409EFF"><Document /></el-icon>
                <span class="title">讲义热度榜</span>
                <el-tag size="small" effect="plain">TOP 10</el-tag>
              </div>
            </template>
            <div class="rank-list">
              <div v-for="(item, index) in lectureRank" :key="item.title" class="rank-item lecture-item">
                <div class="rank-num">{{ index + 1 }}</div>
                <div class="info">
                  <div class="title-text">{{ item.title }}</div>
                  <div class="meta">{{ item.teacher }} · {{ item.category }}</div>
                </div>
                <div class="value-wrap">
                  <span class="val">{{ item.views }}</span>
                  <span class="lab">次浏览</span>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 3. Annotation Contributors -->
        <el-col :span="8">
          <el-card shadow="never" class="ranking-card">
            <template #header>
              <div class="card-header">
                <el-icon color="#67C23A"><EditPen /></el-icon>
                <span class="title">批注达人榜</span>
                <el-button link type="primary">贡献规则</el-button>
              </div>
            </template>
            <div class="rank-list">
              <div v-for="(item, index) in annoRank" :key="item.name" class="rank-item">
                <div class="rank-num" :class="{ 'is-top': index < 3 }">{{ index + 1 }}</div>
                <el-avatar :size="32" :src="item.avatar" />
                <div class="info">
                  <div class="name">{{ item.name }}</div>
                  <div class="meta">获得 {{ item.likes }} 个赞同</div>
                </div>
                <div class="value">
                  <el-tag size="small" type="success" effect="light">{{ item.count }} 条</el-tag>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- Bottom Section: Reward and Quick Actions -->
    <div class="home-bottom mt-24">
      <el-row :gutter="24">
        <el-col :span="16">
          <el-card shadow="never" class="announcement-card">
            <template #header>
              <div class="card-header">
                <el-icon><Notification /></el-icon>
                <span>平台激励计划</span>
              </div>
            </template>
            <div class="incentive-steps">
              <div class="step">
                <div class="icon-box"><el-icon><Star /></el-icon></div>
                <h4>优质批注</h4>
                <p>发布的批注被教师评为“优质”，奖励存储空间 500MB</p>
              </div>
              <el-divider direction="vertical" />
              <div class="step">
                <div class="icon-box"><el-icon><Share /></el-icon></div>
                <h4>分享达人</h4>
                <p>分享的讲义链接被累计访问超过 100 次，点亮勋章</p>
              </div>
              <el-divider direction="vertical" />
              <div class="step">
                <div class="icon-box"><el-icon><Medal /></el-icon></div>
                <h4>上榜奖励</h4>
                <p>进入学习周榜前 3 名，可获得期末平时分加成奖励</p>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <div class="quick-go-card">
            <h3>开启今日学习</h3>
            <p>继续阅读昨日未完成的《SpringBoot 实战》</p>
            <el-button type="primary" size="large" @click="$router.push('/student/lectures')">
              前往讲义库 <el-icon class="ml-8"><ArrowRight /></el-icon>
            </el-button>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue'
import { 
  Timer, Document, EditPen, Trophy, Notification, 
  Star, Share, Medal, ArrowRight, CircleCheck
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import * as UserAPI from '@/api/user'
import * as LectureAPI from '@/api/lecture'

const weekChartRef = ref<HTMLElement>()
const studyRank = ref<any[]>([])
const lectureRank = ref<any[]>([])
const annoRank = ref<any[]>([])
const isLoading = ref(false)

const overview = reactive({
  activeUsers: 0,
  maxStudyHours: 0,
  newAnnotations: 0,
  myWeeklyHours: 0,
  rankingPercent: 0,
  newMedals: 0
})

const todayTask = ref<any>(null)

const initChart = () => {
  if (weekChartRef.value) {
    const myChart = echarts.init(weekChartRef.value)
    myChart.setOption({
      grid: { top: 10, bottom: 20, left: 30, right: 10 },
      xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], axisLine: { show: false } },
      yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
      series: [{
        data: [2.5, 3.8, 1.2, 4.5, 3.0, 5.0, 2.0],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#8ec5fc' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        barWidth: '40%'
      }]
    })
  }
}

onMounted(() => {
  initChart()
  fetchRanks()
})

async function fetchRanks() {
  try {
    isLoading.value = true
    const [studyRes, lectureRes, annoRes, overviewRes, taskRes] = await Promise.all([
      UserAPI.getStudyRank(),
      LectureAPI.getLectureRank(),
      UserAPI.getAnnoRank(),
      UserAPI.getHomeOverview(),
      UserAPI.getTodayTask()
    ])
    studyRank.value = studyRes.data || []
    lectureRank.value = lectureRes.data || []
    annoRank.value = annoRes.data || []
    Object.assign(overview, overviewRes.data)
    todayTask.value = taskRes.data
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.student-home {
  padding-bottom: 40px;
}

.welcome-banner {
  background: linear-gradient(135deg, #1d39c4 0%, #409eff 100%);
  border-radius: 20px;
  padding: 40px;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 12px 32px rgba(29, 57, 196, 0.2);
}

.welcome-content h1 { font-size: 32px; margin: 0 0 12px 0; }
.welcome-content p { font-size: 16px; opacity: 0.9; margin: 0; }

.banner-stats { display: flex; align-items: center; gap: 40px; }
.stat-item { display: flex; flex-direction: column; align-items: center; }
.stat-item .val { font-size: 28px; font-weight: bold; }
.stat-item .lab { font-size: 13px; opacity: 0.8; margin-top: 4px; }

.personal-stats-card { border-radius: 20px; border: none; height: 260px; }
.personal-stats-card .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.personal-stats-card .title { font-weight: bold; font-size: 16px; color: #262626; }

.stats-content { display: flex; height: 160px; }
.stats-left { width: 40%; border-right: 1px solid #f0f2f5; display: flex; flex-direction: column; justify-content: center; }
.main-stat .num { font-size: 42px; font-weight: 800; color: #409EFF; }
.main-stat .unit { font-size: 14px; color: #8c8c8c; margin-left: 4px; }
.main-stat p { margin: 4px 0 0; color: #8c8c8c; font-size: 13px; }

.sub-stats { margin-top: 20px; display: flex; flex-direction: column; gap: 8px; }
.sub-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959; }

.stats-right { flex: 1; padding-left: 20px; }
.week-chart { height: 100%; }

.quick-go-card {
  background: #fff;
  border-radius: 20px;
  padding: 24px;
  height: 260px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.05);
}

.quick-go-card.highlight { background: #fff; }
.quick-go-card .badge { 
  position: absolute; top: 0; right: 0; background: #fef2f2; color: #f87171;
  font-size: 11px; padding: 4px 12px; border-radius: 0 0 0 12px; font-weight: bold;
}

.quick-go-card h3 { margin: 10px 0 8px 0; font-size: 20px; color: #262626; }
.quick-go-card p { font-size: 14px; color: #8c8c8c; margin-bottom: 16px; flex: 1; }
.progress-info { margin-bottom: 20px; }

.ranking-card { border-radius: 16px; border: none; }
.card-header { display: flex; align-items: center; gap: 10px; }
.card-header .title { font-weight: bold; flex: 1; color: #262626; }

.rank-list { display: flex; flex-direction: column; }
.rank-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f5f7fa;
  transition: all 0.3s;
}
.rank-item:last-child { border-bottom: none; }
.rank-item:hover { transform: scale(1.02); }

.rank-num { width: 36px; display: flex; justify-content: center; font-weight: bold; color: #8c8c8c; }
.is-top { color: #262626; font-size: 18px; }

.rank-item.top-1 .rank-num { color: #fadb14; font-size: 24px; }
.rank-item.top-2 .rank-num { color: #d9d9d9; font-size: 22px; }
.rank-item.top-3 .rank-num { color: #ffa940; font-size: 20px; }

.rank-item .info { flex: 1; margin-left: 12px; min-width: 0; }
.rank-item .name { font-weight: 600; color: #262626; font-size: 14px; }
.rank-item .meta { font-size: 12px; color: #bfbfbf; margin-top: 2px; }

.rank-item .value { font-weight: bold; color: #409EFF; font-size: 15px; }

.lecture-item .title-text { 
  font-weight: 600; font-size: 14px; color: #262626; 
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; 
}
.value-wrap { display: flex; flex-direction: column; align-items: flex-end; }
.value-wrap .val { color: #fa8c16; font-weight: bold; }
.value-wrap .lab { font-size: 11px; color: #bfbfbf; }

.announcement-card { border-radius: 16px; height: 100%; border: none; }
.incentive-steps { 
  display: flex; justify-content: space-around; padding: 20px 0; 
  align-items: center; text-align: center;
}
.step { flex: 1; padding: 0 20px; }
.icon-box { 
  width: 48px; height: 48px; border-radius: 12px; background: #f0f7ff; 
  color: #409EFF; display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px; font-size: 24px;
}
.step h4 { margin: 0 0 8px 0; color: #262626; }
.step p { font-size: 12px; color: #8c8c8c; line-height: 1.6; margin: 0; }

.quick-go-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}
.quick-go-card h3 { margin: 0 0 12px 0; font-size: 20px; }
.quick-go-card p { font-size: 14px; color: #8c8c8c; margin-bottom: 24px; }

.mt-24 { margin-top: 24px; }
.ml-8 { margin-left: 8px; }
</style>