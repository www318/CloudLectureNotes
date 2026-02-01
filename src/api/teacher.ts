import request from '../utils/request'
import { createCourse as createNewCourse, getCourseStudents } from './course'
import { getCourseGrades } from './grade'
import { createHomework, getHomeworkSubmissions } from './homework'

/**
 * 获取我教授的课程
 */
export function getMyCourses() {
  return request({
    url: '/teacher/courses',
    method: 'get'
  })
}

/**
 * 获取我的学生
 */
export function getMyStudents() {
  return request({
    url: '/teacher/students',
    method: 'get'
  })
}

/**
 * 布置作业
 * @param courseId 课程ID
 * @param data 作业信息
 */
export function assignHomework(courseId: number, data: any) {
  return request({
    url: `/teacher/homework/${courseId}`,
    method: 'post',
    data
  })
}

/**
 * 获取成绩
 * @param courseId 课程ID
 */
export function getGrades(courseId: number) {
  return request({
    url: `/teacher/grades/${courseId}`,
    method: 'get'
  })
}

/**
 * 获取作业提交列表
 */
export function getHomeworkSubmissionsList(homeworkId: number) {
  return request({
    url: `/teacher/homework/${homeworkId}/submissions`,
    method: 'get'
  })
}

// 导出从其他模块导入的 API
export { getCourseStudents, getCourseGrades, createHomework, getHomeworkSubmissions }

/**
 * 获取待批改作业数量
 */
export function getPendingSubmissionsCount() {
  return request({
    url: '/teacher/pending-submissions',
    method: 'get'
  })
}

/**
 * 获取最近的作业提交
 */
export function getRecentSubmissions() {
  return request({
    url: '/teacher/recent-submissions',
    method: 'get'
  })
}
