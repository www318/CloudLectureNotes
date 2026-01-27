import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useLectureStore = defineStore('lecture', () => {
  // 状态
  const lectureList = ref([])
  const currentLecture = ref(null)
  const loading = ref(false)
  const searchQuery = ref('')

  // 操作
  const setLectureList = (lectures) => {
    lectureList.value = lectures
  }

  const setCurrentLecture = (lecture) => {
    currentLecture.value = lecture
  }

  const addLecture = (lecture) => {
    lectureList.value.push(lecture)
  }

  const updateLecture = (updatedLecture) => {
    const index = lectureList.value.findIndex(lecture => lecture.id === updatedLecture.id)
    if (index !== -1) {
      lectureList.value[index] = updatedLecture
    }
    // 如果是当前讲义，更新当前讲义信息
    if (currentLecture.value && currentLecture.value.id === updatedLecture.id) {
      currentLecture.value = updatedLecture
    }
  }

  const deleteLecture = (lectureId) => {
    lectureList.value = lectureList.value.filter(lecture => lecture.id !== lectureId)
    // 如果删除的是当前讲义，清空当前讲义
    if (currentLecture.value && currentLecture.value.id === lectureId) {
      currentLecture.value = null
    }
  }

  const setLoading = (status) => {
    loading.value = status
  }

  const setSearchQuery = (query) => {
    searchQuery.value = query
  }

  return {
    lectureList,
    currentLecture,
    loading,
    searchQuery,
    setLectureList,
    setCurrentLecture,
    addLecture,
    updateLecture,
    deleteLecture,
    setLoading,
    setSearchQuery
  }
})