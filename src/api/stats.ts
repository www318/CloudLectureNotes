import request from '@/utils/request'

export interface StatsOverview {
  activeUsers: number
  maxStudyHours: number
  newAnnotations: number
  totalCourses: number
  totalStudents: number
  totalTeachers: number
}

export interface HomeworkStat {
  id: number
  title: string
  deadline: string
  submittedCount: number
  totalStudents: number
}

export interface PopularCourse {
  id: number
  name: string
  description: string
  studentCount: number
  homeworkCount: number
  teacherName: string
}

export interface StudentLearningStat {
  id: number
  name: string
  level: number
  enrolledCourses: number
  username: string
  averageScore: number
}

export interface PlatformStats {
  totalUsers: number
  totalLectures: number
  totalViews: number
  storageUsage: number
}

export interface SubjectStat {
  name: string
  lectures: number
  views: number
}

export interface UserStat {
  username: string
  role: string
  upload: number
  view: number
  download: number
}

export function getStatsOverview() {
  return request.get<StatsOverview>('/stats/overview')
}

export function getHomeworkStats(courseId: number) {
  return request.get<HomeworkStat[]>(`/stats/homework/${courseId}`)
}

export function getPopularCourses() {
  return request.get<PopularCourse[]>('/stats/courses/popular')
}

export function getStudentLearningStats() {
  return request.get<StudentLearningStat[]>('/stats/students/learning')
}

export function getPlatformStats() {
  return request.get<PlatformStats>('/stats/platform')
}

export function getSubjectStats() {
  return request.get<SubjectStat[]>('/stats/subjects')
}

export function getUserStats() {
  return request.get<UserStat[]>('/stats/users')
}

export function getOverallChartData() {
  return request.get<{ dates: string[]; visits: number[]; downloads: number[]; uploads: number[] }>('/stats/charts/overall')
}
