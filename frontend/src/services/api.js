import axios from 'axios'
import { PERSONAL_KEY_HEADER, isAiRequest, readPersonalKey } from '../utils/personalAiKey'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
// A deployment built with a server address. Without one (a static demo), accounts live on the device.
export const HAS_SERVER = Boolean(API_BASE_URL)
const APP_BASE_URL = import.meta.env.BASE_URL ?? '/'
const appPath = (path) => `${APP_BASE_URL.replace(/\/$/, '')}${path}`

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // A teacher's own Gemini key goes only with AI requests; the server does not store it
  const ownKey = readPersonalKey()
  if (ownKey && isAiRequest(config.url)) config.headers[PERSONAL_KEY_HEADER] = ownKey
  return config
})

// A static host without the API (GitHub Pages, the Node static server) answers /api/... with an
// HTML page: 200 with index.html, 404 or 405. Such an answer is "no server", never data, so it is
// turned into an error without a response, which every caller already treats as working offline.
const isHtmlResponse = (response) =>
  String(response?.headers?.['content-type'] || '').includes('text/html')
  || (typeof response?.data === 'string' && /^\s*<!doctype html|^\s*<html/i.test(response.data))

const noBackendError = (config) => {
  const error = new Error('Chưa kết nối máy chủ API')
  error.code = 'NO_BACKEND'
  error.config = config
  return error
}

export const isBackendUnavailable = (error) =>
  !error?.response || error.code === 'NO_BACKEND' || error.response.status >= 502

// Handle response errors
api.interceptors.response.use(
  (response) => (isHtmlResponse(response) ? Promise.reject(noBackendError(response.config)) : response),
  (error) => {
    if (error.response && isHtmlResponse(error.response)) {
      return Promise.reject(noBackendError(error.config))
    }
    const token = localStorage.getItem('token')
    const isLocalSession = token?.startsWith('local-token-')
    const isAuthPage = ['/login', '/register', '/judges'].includes(window.location.pathname)

    if (error.response?.status === 401 && !isLocalSession && !isAuthPage) {
      localStorage.removeItem('token')
      window.location.href = appPath('/login')
    }
    return Promise.reject(error)
  }
)

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  googleConfig: () => api.get('/api/auth/google-config'),
  publicSchools: () => api.get('/api/auth/schools'),
  login: (data) => api.post('/api/auth/login', data),
  // A try-it account of the visitor's own, signed in at once
  startDemo: (role) => api.post('/api/auth/demo', { role }),
  getMe: () => api.get('/api/auth/me'),
  changePassword: (data) => api.post('/api/auth/change-password', data),
  logoutEverywhere: () => api.post('/api/auth/logout-all'),
  exportMyData: () => api.get('/api/auth/me/data'),
  deleteMyAccount: (password) => api.delete('/api/auth/me', { data: { password } }),
  resetPassword: (data) => api.post('/api/auth/reset-password', data),
  resetPasswordWithGoogle: (data) => api.post('/api/auth/reset-password/google', data),
}

// Account verification
export const accountsAPI = {
  pending: () => api.get('/api/accounts/pending'),
  review: (userId, data) => api.post(`/api/accounts/${userId}/review`, data),
  teachers: () => api.get('/api/accounts/teachers'),
  assignClasses: (userId, data) => api.put(`/api/accounts/${userId}/classes`, data),
  reviews: () => api.get('/api/accounts/reviews'),
  reviewBatch: (data) => api.post('/api/accounts/review-batch', data),
  reset: (userId, data) => api.post(`/api/accounts/${userId}/reset`, data),
  classMembers: () => api.get('/api/accounts/class-members'),
  classCodes: () => api.get('/api/accounts/class-codes'),
  createClassCode: (data) => api.post('/api/accounts/class-codes', data),
  revokeClassCode: (id) => api.delete(`/api/accounts/class-codes/${id}`),
  teacherInvites: () => api.get('/api/accounts/teacher-invites'),
  googleAccounts: () => api.get('/api/accounts/google-accounts'),
  addGoogleAccount: (data) => api.post('/api/accounts/google-accounts', data),
  removeGoogleAccount: (id) => api.delete(`/api/accounts/google-accounts/${id}`),
  createTeacherInvite: (data) => api.post('/api/accounts/teacher-invites', data),
  revokeTeacherInvite: (id) => api.delete(`/api/accounts/teacher-invites/${id}`),
  updateTeacherInvite: (id, data) => api.patch(`/api/accounts/teacher-invites/${id}`, data),
  passwordResetCode: (userId) => api.post(`/api/accounts/${userId}/password-reset-code`),
  schools: () => api.get('/api/accounts/schools'),
  createSchool: (data) => api.post('/api/accounts/schools', data),
  updateSchool: (id, data) => api.patch(`/api/accounts/schools/${id}`, data),
  setMyClasses: (classes) => api.put('/api/accounts/my-classes', { classes }),
}

// Courses
export const coursesAPI = {
  list: (skip = 0, limit = 10) => api.get('/api/courses', { params: { skip, limit } }),
  get: (id) => api.get(`/api/courses/${id}`),
  create: (data) => api.post('/api/courses', data),
  update: (id, data) => api.put(`/api/courses/${id}`, data),
  delete: (id) => api.delete(`/api/courses/${id}`),
}

// Lessons
export const lessonsAPI = {
  list: (courseId) => api.get(`/api/courses/${courseId}/lessons`),
  get: (id) => api.get(`/api/lessons/${id}`),
  create: (data) => api.post('/api/lessons', data),
  update: (id, data) => api.put(`/api/lessons/${id}`, data),
  delete: (id) => api.delete(`/api/lessons/${id}`),
}

// Questions
export const questionsAPI = {
  list: (lessonId) => api.get(`/api/lessons/${lessonId}/questions`),
  get: (id) => api.get(`/api/questions/${id}`),
  create: (data) => api.post('/api/questions', data),
  update: (id, data) => api.put(`/api/questions/${id}`, data),
  delete: (id) => api.delete(`/api/questions/${id}`),
}

// Live quiz rooms: a teacher opens one, students join with its code
// Quiz designs kept with the teacher's account
export const gameDesignsAPI = {
  list: () => api.get('/api/game-designs'),
  create: (data) => api.post('/api/game-designs', data),
  update: (id, data) => api.put(`/api/game-designs/${id}`, data),
  remove: (id) => api.delete(`/api/game-designs/${id}`),
}

export const gameRoomsAPI = {
  create: (data) => api.post('/api/game-rooms', data),
  get: (code) => api.get(`/api/game-rooms/${code}`),
}

// Quiz
export const quizAPI = {
  startAttempt: (userId, lessonId) => api.post(`/api/quiz/attempts?user_id=${userId}`, { lesson_id: Number(lessonId) }),
  submit: (userId, data) => api.post(`/api/quiz/submit?user_id=${userId}`, data),
  finalizeAttempt: (attemptId, data = {}) => api.post(`/api/quiz/attempts/${attemptId}/finalize`, data),
  getAttempts: (userId, params = {}) =>
    api.get(`/api/quiz/attempts/user/${userId}`, { params }),
  getResults: (userId, skip = 0, limit = 50) =>
    api.get(`/api/quiz/results/user/${userId}`, { params: { skip, limit } }),
  getStats: (questionId) => api.get(`/api/quiz/results/question/${questionId}`),
}

// Chat
export const gblAPI = {
  status: (courseId) => api.get(`/api/gbl/chapters/${courseId}/status`),
  test: (courseId) => api.get(`/api/gbl/chapters/${courseId}/test`),
  submitTest: (courseId, data) => api.post(`/api/gbl/chapters/${courseId}/test`, data),
  recordGame: (courseId, data) => api.post(`/api/gbl/chapters/${courseId}/game-sessions`, data),
  setGroup: (data) => api.put('/api/gbl/groups', data),
  report: (courseId, className) => api.get('/api/gbl/report', { params: { course_id: courseId, class_name: className || undefined } }),
  reportCsv: (courseId, className) =>
    api.get('/api/gbl/report.csv', { params: { course_id: courseId, class_name: className || undefined }, responseType: 'blob' }),
}

export const assessmentAPI = {
  getSelfAssessment: (lessonId) => api.get(`/api/assessment/lessons/${lessonId}/self-assessment`),
  saveSelfAssessment: (lessonId, data) => api.post(`/api/assessment/lessons/${lessonId}/self-assessment`, data),
}

export const chatAPI = {
  workspaceLessons: () => api.get('/api/ai-workspace/lessons'),
  generate: (data) => api.post('/api/ai-workspace/generate', data, { timeout: 180000 }),
  checkKey: (key) => api.post('/api/ai-workspace/check-key', null, { headers: { 'X-Gemini-Key': key }, timeout: 60000 }),
  message: (userId, data) => api.post(`/api/chat/message?user_id=${userId}`, data),
  status: () => api.get('/api/chat/status'),
  feedback: (messageId, data) => api.post(`/api/chat/message/${messageId}/feedback`, data),
  conversation: (userId, sessionId) => api.get(`/api/chat/history/${userId}`, { params: { session_id: sessionId, limit: 50 } }),
  clearHistory: (userId) => api.delete(`/api/chat/history/${userId}`),
  history: (userId, lessonId = null, skip = 0, limit = 50) =>
    api.get(`/api/chat/history/${userId}`, {
      params: { lesson_id: lessonId, skip, limit }
    }),
}

// Notices about students for their teachers and the school
export const notificationsAPI = {
  list: () => api.get('/api/notifications'),
  unreadCount: () => api.get('/api/notifications/unread-count'),
  markRead: (id) => api.post(`/api/notifications/${id}/read`),
  markAllRead: () => api.post('/api/notifications/read-all'),
}

// Administrators' dashboard
export const adminDashboardAPI = {
  overview: () => api.get('/api/admin-dashboard/overview'),
  accounts: (params) => api.get('/api/admin-dashboard/accounts', { params }),
  logins: (params) => api.get('/api/admin-dashboard/logins', { params }),
}

// Responsible AI controls for teachers
export const aiSafetyAPI = {
  examMode: () => api.get('/api/ai-safety/exam-mode'),
  startExam: (data) => api.post('/api/ai-safety/exam-mode', data),
  endExam: (className) => api.delete(`/api/ai-safety/exam-mode/${encodeURIComponent(className)}`),
  flagged: (state = 'open') => api.get('/api/ai-safety/flagged', { params: { state } }),
  review: (messageId, data) => api.post(`/api/ai-safety/flagged/${messageId}/review`, data),
  usage: () => api.get('/api/ai-safety/usage'),
}

// Personalized learning
export const learningAPI = {
  trackEvent: (userId, data) => api.post(`/api/learning/users/${userId}/events`, data),
  trackEventsBatch: (userId, events) => api.post(`/api/learning/users/${userId}/events/batch`, events),
  getEvents: (userId, lessonId = null, limit = 50) =>
    api.get(`/api/learning/users/${userId}/events`, {
      params: { lesson_id: lessonId, limit },
    }),
  getDashboard: (userId, courseId = null) =>
    api.get(`/api/learning/users/${userId}/dashboard`, {
      params: { course_id: courseId },
    }),
  getTeacherAnalytics: () => api.get('/api/learning/teacher/analytics'),
  getJourney: (userId) => api.get(`/api/learning/users/${userId}/journey`),
  getChallenge: () => api.get('/api/learning/challenge/today'),
  submitChallenge: (answers) => api.post('/api/learning/challenge/today', { answers }),
  getLeaderboard: (className = null) => api.get('/api/learning/leaderboard', { params: { class_name: className || undefined } }),
  getClassReport: (className = null) => api.get('/api/learning/teacher/report', { params: { class_name: className || undefined } }),
  downloadClassReport: (className = null) =>
    api.get('/api/learning/teacher/report.csv', { params: { class_name: className || undefined }, responseType: 'blob' }),
  getLessonProgress: (userId, lessonId) =>
    api.get(`/api/learning/users/${userId}/lessons/${lessonId}/progress`),
  updateLessonProgress: (userId, lessonId, data) =>
    api.put(`/api/learning/users/${userId}/lessons/${lessonId}/progress`, data),
}

// Shared reference materials
export const materialsAPI = {
  list: (params = {}) => api.get('/api/materials', { params }),
  upload: (formData) =>
    api.post('/api/materials', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  download: (materialId) =>
    api.get(`/api/materials/${materialId}/download`, {
      responseType: 'blob',
    }),
  delete: (materialId) => api.delete(`/api/materials/${materialId}`),
}

export const classroomAPI = {
  listPosts: (params = {}) => api.get('/api/classroom/posts', { params }),
  createPost: (data) => api.post('/api/classroom/posts', data),
  listAssignments: (params = {}) => api.get('/api/classroom/assignments', { params }),
  createAssignment: (data) => api.post('/api/classroom/assignments', data),
  listSubmissions: (assignmentId) =>
    api.get(`/api/classroom/assignments/${assignmentId}/submissions`),
  mySubmissions: () => api.get('/api/classroom/my-submissions'),
  gradeSubmission: (submissionId, data) =>
    api.patch(`/api/classroom/submissions/${submissionId}/grade`, data),
  submitAssignment: (assignmentId, formData) =>
    api.post(`/api/classroom/assignments/${assignmentId}/submissions`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  downloadSubmission: (submissionId) =>
    api.get(`/api/classroom/submissions/${submissionId}/download`, {
      responseType: 'blob',
    }),
}

export const nova3dAPI = {
  getConfig: () => api.get('/api/nova3d/config'),
  generateFourStrokeEngine: (data = {}) => api.post('/api/nova3d/four-stroke-engine', data),
  getWorkflowStatus: (workflowId) => api.get(`/api/nova3d/workflows/${workflowId}/status`),
  getWorkflowResult: (workflowId) => api.get(`/api/nova3d/workflows/${workflowId}/result`),
}

export default api
