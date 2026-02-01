import request from '@/utils/request'

export interface ClassInfo {
  id: number
  name: string
  studentCount: number
  progress: number
  activeCount: number
  teacher: string
  lastActive: string
}

export interface ClassStudent {
  id: number
  name: string
  studentId: string
  duration: string
  views: number
  isOnline: boolean
  className: string
}

export function getClasses() {
  return request.get<ClassInfo[]>('/admin/classes')
}

export function getClassStudents(classId: number) {
  return request.get<ClassStudent[]>(`/admin/classes/${classId}/students`)
}

export function getClassStats() {
  return request.get<{ totalStudents: number; todayActive: number }>('/admin/classes/stats')
}
