import request from '../utils/request'

/**
 * 获取作业详情
 */
export function getHomeworkById(id: number) {
  return request({
    url: `/homework/${id}`,
    method: 'get'
  })
}

/**
 * 获取课程作业列表
 */
export function getCourseHomework(courseId: number) {
  return request({
    url: `/homework/course/${courseId}`,
    method: 'get'
  })
}

/**
 * 提交作业
 */
export function submitHomework(homeworkId: number, data: { content?: string; fileUrl?: string }) {
  return request({
    url: `/homework/${homeworkId}/submit`,
    method: 'post',
    data
  })
}

/**
 * 获取作业提交列表
 */
export function getHomeworkSubmissions(homeworkId: number) {
  return request({
    url: `/homework/${homeworkId}/submissions`,
    method: 'get'
  })
}

/**
 * 布置作业（教师）
 */
export function createHomework(data: any) {
  return request({
    url: '/homework',
    method: 'post',
    data
  })
}

/**
 * 更新作业（教师）
 */
export function updateHomework(id: number, data: any) {
  return request({
    url: `/homework/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除作业（教师）
 */
export function deleteHomework(id: number) {
  return request({
    url: `/homework/${id}`,
    method: 'delete'
  })
}
