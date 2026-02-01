import request from '../utils/request'

/**
 * 获取所有已发布课程（公开）
 */
export function getPublishedCourses() {
  return request({
    url: '/courses/published',
    method: 'get'
  })
}

/**
 * 获取课程详情
 */
export function getCourseById(id: number) {
  return request({
    url: `/courses/${id}`,
    method: 'get'
  })
}

/**
 * 获取课程统计
 */
export function getCourseStats(id: number) {
  return request({
    url: `/courses/${id}/stats`,
    method: 'get'
  })
}

/**
 * 学生选课
 */
export function enrollCourse(id: number) {
  return request({
    url: `/courses/${id}/enroll`,
    method: 'post'
  })
}

/**
 * 学生退课
 */
export function dropCourse(id: number) {
  return request({
    url: `/courses/${id}/enroll`,
    method: 'delete'
  })
}

/**
 * 获取选课学生列表
 */
export function getCourseStudents(id: number) {
  return request({
    url: `/courses/${id}/students`,
    method: 'get'
  })
}

/**
 * 创建课程（教师）
 */
export function createCourse(data: any) {
  return request({
    url: '/courses',
    method: 'post',
    data
  })
}

/**
 * 更新课程（教师）
 */
export function updateCourse(id: number, data: any) {
  return request({
    url: `/courses/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除课程（教师）
 */
export function deleteCourse(id: number) {
  return request({
    url: `/courses/${id}`,
    method: 'delete'
  })
}
