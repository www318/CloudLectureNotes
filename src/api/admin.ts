import request from '../utils/request'

/**
 * 获取所有用户
 */
export function getAllUsers() {
  return request({
    url: '/admin/users',
    method: 'get'
  })
}

/**
 * 获取所有课程
 */
export function getAllCourses() {
  return request({
    url: '/admin/courses',
    method: 'get'
  })
}

/**
 * 获取系统统计数据
 */
export function getStats() {
  return request({
    url: '/admin/stats',
    method: 'get'
  })
}

/**
 * 删除用户
 * @param id 用户ID
 */
export function deleteUser(id: number) {
  return request({
    url: `/admin/users/${id}`,
    method: 'delete'
  })
}

/**
 * 获取系统日志
 */
export function getSystemLogs(params?: { type?: string; limit?: number }) {
  return request({
    url: '/admin/logs',
    method: 'get',
    params
  })
}

/**
 * 获取系统异常
 */
export function getSystemExceptions() {
  return request({
    url: '/admin/exceptions',
    method: 'get'
  })
}

/**
 * 获取缓存统计
 */
export function getCacheStats() {
  return request({
    url: '/admin/cache/stats',
    method: 'get'
  })
}

/**
 * 清理全部缓存
 */
export function clearAllCache() {
  return request({
    url: '/admin/cache/clear',
    method: 'post'
  })
}

/**
 * 清理过期缓存
 */
export function clearExpiredCache() {
  return request({
    url: '/admin/cache/clear-expired',
    method: 'post'
  })
}
