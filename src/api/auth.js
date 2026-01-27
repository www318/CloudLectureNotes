import request from '../utils/request'

// 认证相关API
export const authApi = {
  // 登录
  login: (data) => {
    return request.post('/auth/login', data)
  },
  
  // 注册
  register: (data) => {
    return request.post('/auth/register', data)
  },
  
  // 退出登录
  logout: () => {
    return request.post('/auth/logout')
  },
  
  // 获取当前用户信息
  getCurrentUser: () => {
    return request.get('/auth/current-user')
  },
  
  // 刷新token
  refreshToken: () => {
    return request.post('/auth/refresh-token')
  },
  
  // 修改密码
  changePassword: (data) => {
    return request.post('/auth/change-password', data)
  }
}