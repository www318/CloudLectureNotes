import request from '@/utils/request'

export interface Message {
  id: number
  title: string
  content: string
  type: 'system' | 'homework' | 'grade' | 'reply'
  isRead: boolean
  createdAt: string
  summary?: string
  link?: string
}

export interface MessageQuery {
  type?: string
  q?: string
  limit?: number
}

export function getMessages(params?: MessageQuery) {
  return request.get<Message[]>('/messages', { params })
}

export function getUnreadCount() {
  return request.get<{ count: number }>('/messages/unread-count')
}

export function markAsRead(id: number) {
  return request.put<{ message: string }>(`/messages/${id}/read`)
}

export function deleteMessage(id: number) {
  return request.delete<{ message: string }>(`/messages/${id}`)
}

export function createMessage(data: Partial<Message>) {
  return request.post<{ id: number; message: string }>('/messages', data)
}

export function markAllAsRead() {
  return Promise.all([1, 2, 3, 4, 5].map(id => markAsRead(id).catch(() => null)))
}
