import request from '../utils/request'

/**
 * 获取讲义列表
 * @param params 筛选参数
 */
export function getLectures(params?: any) {
  return request({
    url: '/lectures',
    method: 'get',
    params
  })
}

/**
 * 获取讲义详情
 * @param id 讲义ID
 */
export function getLectureDetail(id: string | number) {
  return request({
    url: `/lectures/${id}`,
    method: 'get'
  })
}

/**
 * 上传讲义
 * @param data 讲义表单数据
 */
export function uploadLecture(data: FormData) {
  return request({
    url: '/lectures/upload',
    method: 'post',
    data,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

/**
 * 更新讲义 (在线编辑保存)
 * @param id 讲义ID
 * @param data 更新内容
 */
export function updateLecture(id: string | number, data: any) {
  return request({
    url: `/lectures/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除讲义
 * @param id 讲义ID
 */
export function deleteLecture(id: string | number) {
  return request({
    url: `/lectures/${id}`,
    method: 'delete'
  })
}

/**
 * 获取下载任务列表
 */
export function getDownloadTasks() {
  return request({
    url: '/lectures/downloads',
    method: 'get'
  })
}

/**
 * 提交批注
 * @param lectureId 讲义ID
 * @param data 批注数据
 */
export function submitAnnotation(lectureId: string | number, data: any) {
  return request({
    url: `/lectures/${lectureId}/annotations`,
    method: 'post',
    data
  })
}

/**
 * 获取讲义批注
 * @param lectureId 讲义ID
 */
export function getAnnotations(lectureId: string | number) {
  return request({
    url: `/lectures/${lectureId}/annotations`,
    method: 'get'
  })
}

/**
 * 获取讲义热度榜单
 */
export function getLectureRank() {
  return request({
    url: '/rank/lectures',
    method: 'get'
  })
}
