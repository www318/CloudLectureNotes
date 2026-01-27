import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // 状态
  const theme = ref(localStorage.getItem('theme') || 'light')
  const language = ref(localStorage.getItem('language') || 'zh-CN')
  const sidebarCollapsed = ref(false)
  const loading = ref(false)
  const currentLayout = ref('default')

  // 计算属性
  const isDarkMode = computed(() => theme.value === 'dark')

  // 操作
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', theme.value)
    applyTheme()
  }

  const setTheme = (newTheme) => {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
    applyTheme()
  }

  const setLanguage = (newLanguage) => {
    language.value = newLanguage
    localStorage.setItem('language', newLanguage)
  }

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  const setSidebarCollapsed = (collapsed) => {
    sidebarCollapsed.value = collapsed
  }

  const setLoading = (status) => {
    loading.value = status
  }

  const setCurrentLayout = (layout) => {
    currentLayout.value = layout
  }

  // 应用主题
  const applyTheme = () => {
    if (isDarkMode.value) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }

  // 初始化主题
  const initTheme = () => {
    applyTheme()
  }

  return {
    theme,
    language,
    sidebarCollapsed,
    loading,
    currentLayout,
    isDarkMode,
    toggleTheme,
    setTheme,
    setLanguage,
    toggleSidebar,
    setSidebarCollapsed,
    setLoading,
    setCurrentLayout,
    initTheme
  }
})