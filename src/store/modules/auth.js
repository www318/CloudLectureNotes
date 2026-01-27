import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import request from '../../utils/request'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(null)
  const isLoggedIn = computed(() => !!token.value)

  // 操作
  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  const initUserInfo = async () => {
    const savedInfo = localStorage.getItem('userInfo')
    if (savedInfo) {
      userInfo.value = JSON.parse(savedInfo)
    } else if (token.value) {
      // 如果没有保存的用户信息但有token，从API获取
      await fetchUserInfo()
    }
  }

  const fetchUserInfo = async () => {
    if (!token.value) return
    
    try {
      const userInfo = await request.get('/auth/userinfo')
      if (userInfo) {
        setUserInfo(userInfo)
        return userInfo
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
      // 如果获取用户信息失败，清除token并跳转到登录页
      logout()
    }
  }

  const updateUserInfo = (updatedInfo) => {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...updatedInfo }
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    setToken,
    setUserInfo,
    updateUserInfo,
    logout,
    initUserInfo
  }
})