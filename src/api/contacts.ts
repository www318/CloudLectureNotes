import request from '../utils/request'

export function getContacts(params?: { type?: string; q?: string }) {
  return request({
    url: '/contacts',
    method: 'get',
    params
  })
}

export function getStudents() {
  return request({
    url: '/contacts/students',
    method: 'get'
  })
}

export function getTeachers() {
  return request({
    url: '/contacts/teachers',
    method: 'get'
  })
}
