import request from '../utils/request'

/**
 * 获取公告详情
 */
export function getAnnouncementById(id: number) {
  return request({
    url: `/announcements/${id}`,
    method: 'get'
  })
}

/**
 * 获取课程公告列表
 */
export function getCourseAnnouncements(courseId: number) {
  return request({
    url: `/announcements/courses/${courseId}`,
    method: 'get'
  })
}

/**
 * 发布公告（教师）
 */
export function createAnnouncement(data: any) {
  return request({
    url: '/announcements',
    method: 'post',
    data
  })
}

/**
 * 更新公告（教师）
 */
export function updateAnnouncement(id: number, data: any) {
  return request({
    url: `/announcements/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除公告（教师）
 */
export function deleteAnnouncement(id: number) {
  return request({
    url: `/announcements/${id}`,
    method: 'delete'
  })
}
