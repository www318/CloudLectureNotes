import request from '../utils/request'

export function getFavorites() {
  return request({
    url: '/favorites',
    method: 'get'
  })
}

export function createFavorite(data: { name: string; description?: string }) {
  return request({
    url: '/favorites',
    method: 'post',
    data
  })
}

export function uncollectLecture(lectureId: number) {
  return request({
    url: `/favorites/lectures/${lectureId}`,
    method: 'delete'
  })
}

export function getMyHistory() {
  return request({
    url: '/student/courses',
    method: 'get'
  })
}
