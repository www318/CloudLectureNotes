import request from '../utils/request'

/**
 * 获取用户资料
 */
export function getUserProfile() {
  return request({
    url: '/user/profile',
    method: 'get'
  })
}

/**
 * 更新用户资料
 * @param data 资料信息
 */
export function updateUserProfile(data: any) {
  return request({
    url: '/user/profile',
    method: 'put',
    data
  })
}

/**
 * 获取登录设备列表
 */
export function getLoginDevices() {
  return request({
    url: '/user/devices',
    method: 'get'
  })
}

/**
 * 下线指定设备
 * @param deviceId 设备ID
 */
export function logoutDevice(deviceId: string) {
  return request({
    url: `/user/devices/${deviceId}`,
    method: 'delete'
  })
}

/**
 * 获取存储空间详情
 */
export function getStorageInfo() {
  return request({
    url: '/user/storage',
    method: 'get'
  })
}

/**
 * 获取荣誉勋章列表
 */
export function getMedals() {
  return request({
    url: '/user/medals',
    method: 'get'
  })
}

/**
 * 获取学习统计数据
 * @param range 范围 (week/month)
 */
export function getLearningStats(range: string) {
  return request({
    url: '/user/stats',
    method: 'get',
    params: { range }
  })
}

/**
 * 获取学习时长榜单
 */
export function getStudyRank() {
  return request({
    url: '/rank/study',
    method: 'get'
  })
}

/**
 * 获取批注达人榜单
 */
export function getAnnoRank() {
  return request({
    url: '/rank/anno',
    method: 'get'
  })
}

/**
 * 获取首页概览数据
 */
export function getHomeOverview() {
  return request({
    url: '/user/home/overview',
    method: 'get'
  })
}

/**
 * 获取今日任务
 */
export function getTodayTask() {
  return request({
    url: '/user/home/today-task',
    method: 'get'
  })
}
