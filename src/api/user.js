import request from '../utils/request'

// 用户相关API
export const userApi = {
  // 获取用户列表
  getUserList: (params) => {
    return request.get('/users', { params })
  },
  
  // 获取用户详情
  getUserDetail: (id) => {
    return request.get(`/users/${id}`)
  },
  
  // 创建用户
  createUser: (data) => {
    return request.post('/users', data)
  },
  
  // 更新用户
  updateUser: (id, data) => {
    return request.put(`/users/${id}`, data)
  },
  
  // 删除用户
  deleteUser: (id) => {
    return request.delete(`/users/${id}`)
  },
  
  // 批量删除用户
  batchDeleteUser: (ids) => {
    return request.delete('/users/batch', { data: { ids } })
  },
  
  // 冻结/解冻用户
  toggleUserStatus: (id, status) => {
    return request.put(`/users/${id}/status`, { status })
  },
  
  // 获取用户角色列表
  getUserRoles: () => {
    return request.get('/users/roles')
  },
  
  // 分配用户角色
  assignUserRole: (id, roles) => {
    return request.put(`/users/${id}/roles`, { roles })
  },
  
  // 获取用户权限
  getUserPermissions: (id) => {
    return request.get(`/users/${id}/permissions`)
  },
  
  // 更新用户信息
  updateUserInfo: (data) => {
    return request.put('/users/info', data)
  },
  
  // 上传用户头像
  uploadAvatar: (data) => {
    return request.post('/users/avatar', data, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
  
  // 获取用户统计信息
  getUserStats: () => {
    return request.get('/users/stats')
  }
}