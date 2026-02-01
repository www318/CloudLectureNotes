import request from '../utils/request'

export function getHistory(params?: { q?: string; limit?: number }) {
  return request({
    url: '/history',
    method: 'get',
    params
  })
}

export function getRecentHistory(limit?: number) {
  return request({
    url: '/history/recent',
    method: 'get',
    params: { limit }
  })
}

export function clearHistory() {
  return request({
    url: '/history',
    method: 'delete'
  })
}
