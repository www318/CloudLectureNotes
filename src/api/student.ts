import request from '../utils/request'
import { getCourseStudents, getCourseHomework } from './course'

/**
 * 获取我选修的课程
 */
export function getMyCourses() {
  return request({
    url: '/student/courses',
    method: 'get'
  })
}

/**
 * 获取我的作业
 */
export function getMyHomework() {
  return request({
    url: '/student/homework',
    method: 'get'
  })
}

/**
 * 提交作业
 * @param homeworkId 作业ID
 * @param data 提交内容
 */
export function submitHomework(homeworkId: number, data: { content?: string; fileUrl?: string }) {
  return request({
    url: `/student/homework/${homeworkId}/submit`,
    method: 'post',
    data
  })
}

/**
 * 获取我的成绩
 */
export function getMyGrades() {
  return request({
    url: '/student/grades',
    method: 'get'
  })
}

/**
 * 获取学习进度
 */
export function getMyProgress() {
  return request({
    url: '/student/progress',
    method: 'get'
  })
}

// 导出新增的 API
export { getCourseStudents, getCourseHomework }
