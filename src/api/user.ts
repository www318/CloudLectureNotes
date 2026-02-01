import request from '../utils/request'

export function getUserProfile() {
  return request({
    url: '/user/profile',
    method: 'get'
  })
}

export function updateUserProfile(data: any) {
  return request({
    url: '/user/profile',
    method: 'put',
    data
  })
}

export function getHomeOverview() {
  return request({
    url: '/stats/overview',
    method: 'get'
  })
}

export function getStudentStats() {
  return request({
    url: '/stats/students/learning',
    method: 'get'
  })
}

export function getPopularCourses() {
  return request({
    url: '/stats/courses/popular',
    method: 'get'
  })
}

export function getCourseStats(courseId: number) {
  return request({
    url: `/courses/${courseId}/stats`,
    method: 'get'
  })
}

export function getMyCourses() {
  return request({
    url: '/student/courses',
    method: 'get'
  })
}

export function getMyGrades() {
  return request({
    url: '/grades/my',
    method: 'get'
  })
}

export function getMyGradeStats() {
  return request({
    url: '/grades/my/stats',
    method: 'get'
  })
}

export function getStudentProgress() {
  return request({
    url: '/student/progress',
    method: 'get'
  })
}

export function getMyHomework() {
  return request({
    url: '/student/homework',
    method: 'get'
  })
}

export function getLoginDevices() {
  return request({
    url: '/user/devices',
    method: 'get'
  })
}

export function getStorageInfo() {
  return request({
    url: '/user/storage',
    method: 'get'
  })
}

export function getMedals() {
  return request({
    url: '/user/medals',
    method: 'get'
  })
}

export function getAnnoRank() {
  return request({
    url: '/rank/anno',
    method: 'get'
  })
}

export function getStudyRank() {
  return request({
    url: '/rank/study',
    method: 'get'
  })
}

export function getLectureRank() {
  return request({
    url: '/rank/lectures',
    method: 'get'
  })
}

export function getHomeTodayTask() {
  return request({
    url: '/user/home/today-task',
    method: 'get'
  })
}
