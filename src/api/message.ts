import request from '../utils/request'

/**
 * 获取消息列表
 * @param params 分类等参数
 */
export function getMessages(params?: any) {
  return request({
    url: '/messages',
    method: 'get',
    params
  })
}

/**
 * 标记消息为已读
 * @param id 消息ID
 */
export function markAsRead(id: string | number) {
  return request({
    url: `/messages/${id}/read`,
    method: 'put'
  })
}

/**
 * 获取未读消息统计
 */
export function getUnreadCount() {
  return request({
    url: '/messages/unread-count',
    method: 'get'
  })
}

/**
 * 删除消息
 * @param id 消息ID
 */
export function deleteMessage(id: string | number) {
  return request({
    url: `/messages/${id}`,
    method: 'delete'
  })
}
