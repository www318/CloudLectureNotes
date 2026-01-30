import request from '../utils/request'

/**
 * 获取收藏夹列表
 */
export function getFavorites() {
  return request({
    url: '/favorites',
    method: 'get'
  })
}

/**
 * 创建收藏夹
 * @param data 收藏夹信息
 */
export function createFavorite(data: any) {
  return request({
    url: '/favorites',
    method: 'post',
    data
  })
}

/**
 * 收藏讲义
 * @param lectureId 讲义ID
 * @param folderId 收藏夹ID
 */
export function collectLecture(lectureId: string | number, folderId: string | number) {
  return request({
    url: '/favorites/collect',
    method: 'post',
    data: { lectureId, folderId }
  })
}

/**
 * 取消收藏
 * @param lectureId 讲义ID
 */
export function uncollectLecture(lectureId: string | number) {
  return request({
    url: `/favorites/collect/${lectureId}`,
    method: 'delete'
  })
}
