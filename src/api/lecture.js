import request from '../utils/request'

// 讲义相关API
export const lectureApi = {
  // 获取讲义列表
  getLectureList: (params) => {
    return request.get('/lectures', { params })
  },
  
  // 获取讲义详情
  getLectureDetail: (id) => {
    return request.get(`/lectures/${id}`)
  },
  
  // 创建讲义
  createLecture: (data) => {
    return request.post('/lectures', data)
  },
  
  // 更新讲义
  updateLecture: (id, data) => {
    return request.put(`/lectures/${id}`, data)
  },
  
  // 删除讲义
  deleteLecture: (id) => {
    return request.delete(`/lectures/${id}`)
  },
  
  // 批量删除讲义
  batchDeleteLecture: (ids) => {
    return request.delete('/lectures/batch', { data: { ids } })
  },
  
  // 上传讲义文件
  uploadLectureFile: (data) => {
    return request.post('/lectures/upload', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 预览讲义
  previewLecture: (id) => {
    return request.get(`/lectures/${id}/preview`, {
      responseType: 'blob'
    })
  },
  
  // 下载讲义
  downloadLecture: (id) => {
    return request.get(`/lectures/${id}/download`, {
      responseType: 'blob'
    })
  },
  
  // 发布讲义
  publishLecture: (id) => {
    return request.put(`/lectures/${id}/publish`)
  },
  
  // 撤销发布
  unpublishLecture: (id) => {
    return request.put(`/lectures/${id}/unpublish`)
  },
  
  // 获取讲义统计信息
  getLectureStats: () => {
    return request.get('/lectures/stats')
  },
  
  // 搜索讲义
  searchLectures: (params) => {
    return request.get('/lectures/search', { params })
  }
}