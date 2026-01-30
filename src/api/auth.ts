import request from '../utils/request'

/**
 * 登录接口
 * @param data 登录信息
 */
export function login(data: any) {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

/**
 * 获取用户信息
 */
export function getInfo() {
  return request({
    url: '/auth/info',
    method: 'get'
  })
}

/**
 * 注册接口
 * @param data 注册信息
 */
export function register(data: any) {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

/**
 * 退出登录
 */
export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}
