import axios from 'axios'
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'

// 创建 axios 实例
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api', // 后端 API 地址
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data
    
    // 登录接口返回格式: { token, type, user }
    if (res.token && res.user) {
      return res
    }
    
    // 新的统一响应格式: { code: 200, message: "success", data: ... }
    if (res.code !== undefined) {
      if (res.code !== 200) {
        ElMessage.error(res.message || '系统异常')
        return Promise.reject(new Error(res.message || 'Error'))
      }
      return res.data
    }
    
    // 后端旧格式兼容: { data: [...], message: "获取成功" }
    if (res.data !== undefined && res.message !== undefined) {
      return res.data
    }
    
    // 其他情况直接返回
    return res
  },
  (error) => {
    // 处理 HTTP 错误状态码
    if (error.response) {
      const { status, data } = error.response
      switch (status) {
        case 401:
          ElMessage.error(data?.error || '未授权，请重新登录')
          localStorage.removeItem('token')
          localStorage.removeItem('role')
          localStorage.removeItem('user')
          window.location.href = '/'
          break
        case 403:
          ElMessage.error(data?.error || '权限不足')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器错误')
          break
        default:
          ElMessage.error(data?.error || error.message || '网络请求失败')
      }
    } else {
      ElMessage.error(error.message || '网络请求失败')
    }
    return Promise.reject(error)
  }
)

export default service
