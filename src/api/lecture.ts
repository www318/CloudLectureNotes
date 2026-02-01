import request from '../utils/request'

export function getLectures(params?: { q?: string; sort?: string; page?: number; limit?: number }) {
  return request({
    url: '/lectures',
    method: 'get',
    params
  })
}

export function getPublishedCourses() {
  return request({
    url: '/courses/published',
    method: 'get'
  })
}

export function getCourseById(id: number) {
  return request({
    url: `/courses/${id}`,
    method: 'get'
  })
}

export function enrollCourse(id: number) {
  return request({
    url: `/courses/${id}/enroll`,
    method: 'post'
  })
}

export function dropCourse(id: number) {
  return request({
    url: `/courses/${id}/enroll`,
    method: 'delete'
  })
}

export function getCourseStudents(id: number) {
  return request({
    url: `/courses/${id}/students`,
    method: 'get'
  })
}

export function createCourse(data: any) {
  return request({
    url: '/courses',
    method: 'post',
    data
  })
}

export function updateCourse(id: number, data: any) {
  return request({
    url: `/courses/${id}`,
    method: 'put',
    data
  })
}

export function deleteCourse(id: number) {
  return request({
    url: `/courses/${id}`,
    method: 'delete'
  })
}

export function getCourseHomework(courseId: number) {
  return request({
    url: `/homework/course/${courseId}`,
    method: 'get'
  })
}

export function submitHomework(homeworkId: number, data: { content?: string; fileUrl?: string }) {
  return request({
    url: `/homework/${homeworkId}/submit`,
    method: 'post',
    data
  })
}

export function getHomeworkSubmissions(homeworkId: number) {
  return request({
    url: `/homework/${homeworkId}/submissions`,
    method: 'get'
  })
}

export function getCourseGrades(courseId: number) {
  return request({
    url: `/grades/courses/${courseId}`,
    method: 'get'
  })
}

export function gradeSubmission(submissionId: number, data: { score: number; comment?: string }) {
  return request({
    url: `/grades/submissions/${submissionId}`,
    method: 'post',
    data
  })
}

export function getCourseAnnouncements(courseId: number) {
  return request({
    url: `/announcements/courses/${courseId}`,
    method: 'get'
  })
}

export function createAnnouncement(data: any) {
  return request({
    url: '/announcements',
    method: 'post',
    data
  })
}

export function uploadLecture(data: FormData) {
  return request({
    url: '/lectures',
    method: 'post',
    data,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function deleteLecture(id: number) {
  return request({
    url: `/lectures/${id}`,
    method: 'delete'
  })
}

export function updateLecture(id: number, data: any) {
  return request({
    url: `/lectures/${id}`,
    method: 'put',
    data
  })
}
