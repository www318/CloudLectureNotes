import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 状态
  const currentUser = ref(null)
  const userList = ref([])
  const loading = ref(false)

  // 操作
  const setCurrentUser = (user) => {
    currentUser.value = user
  }

  const setUserList = (users) => {
    userList.value = users
  }

  const addUser = (user) => {
    userList.value.push(user)
  }

  const updateUser = (updatedUser) => {
    const index = userList.value.findIndex(user => user.id === updatedUser.id)
    if (index !== -1) {
      userList.value[index] = updatedUser
    }
    // 如果是当前用户，更新当前用户信息
    if (currentUser.value && currentUser.value.id === updatedUser.id) {
      currentUser.value = updatedUser
    }
  }

  const deleteUser = (userId) => {
    userList.value = userList.value.filter(user => user.id !== userId)
  }

  const setLoading = (status) => {
    loading.value = status
  }

  return {
    currentUser,
    userList,
    loading,
    setCurrentUser,
    setUserList,
    addUser,
    updateUser,
    deleteUser,
    setLoading
  }
})