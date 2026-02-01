import request from '../utils/request'

/**
 * 给作业评分（教师）
 */
export function gradeSubmission(submissionId: number, data: { score: number; comment?: string }) {
  return request({
    url: `/grades/submissions/${submissionId}`,
    method: 'post',
    data
  })
}

/**
 * 更新成绩（教师）
 */
export function updateGrade(id: number, data: { score?: number; comment?: string }) {
  return request({
    url: `/grades/${id}`,
    method: 'put',
    data
  })
}

/**
 * 获取课程成绩列表（教师）
 */
export function getCourseGrades(courseId: number) {
  return request({
    url: `/grades/courses/${courseId}`,
    method: 'get'
  })
}

/**
 * 获取课程成绩统计（教师）
 */
export function getCourseGradeStats(courseId: number) {
  return request({
    url: `/grades/courses/${courseId}/stats`,
    method: 'get'
  })
}

/**
 * 学生查看自己的成绩
 */
export function getMyGrades() {
  return request({
    url: '/grades/my',
    method: 'get'
  })
}

/**
 * 学生查看自己的成绩统计
 */
export function getMyGradeStats() {
  return request({
    url: '/grades/my/stats',
    method: 'get'
  })
}

/**
 * 删除成绩（教师）
 */
export function deleteGrade(id: number) {
  return request({
    url: `/grades/${id}`,
    method: 'delete'
  })
}
