import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  googleLogin: (credential) => api.post('/auth/google', { credential }),
  getMe: () => api.get('/auth/me'),
  updateDetails: (data) => api.put('/auth/updatedetails', data),
  updatePassword: (data) => api.put('/auth/updatepassword', data),
  logout: () => api.post('/auth/logout')
};

// Leave API
export const leaveAPI = {
  submit: (leaveData) => api.post('/leave/submit', leaveData),
  analyzeGaps: (leaveId) => api.post(`/leave/${leaveId}/analyze-gaps`),
  getMyRequests: () => api.get('/leave/my-requests'),
  getRequest: (id) => api.get(`/leave/${id}`),
  getAllRequests: (params) => api.get('/leave/all', { params }),
  updateStatus: (id, data) => api.put(`/leave/${id}/status`, data),
  deleteRequest: (id) => api.delete(`/leave/${id}`)
};

// Test API
export const testAPI = {
  generate: (leaveRequestId) => api.post(`/tests/generate/${leaveRequestId}`),
  startTest: (testId) => api.post(`/tests/${testId}/start`),
  getTest: (testId) => api.get(`/tests/${testId}`),
  submitAnswer: (attemptId, answerData) => api.post(`/tests/attempt/${attemptId}/answer`, answerData),
  submitTest: (attemptId) => api.post(`/tests/attempt/${attemptId}/submit`),
  trackProctor: (attemptId, eventData) => api.post(`/tests/attempt/${attemptId}/proctor`, eventData)
};

// Analytics API
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getLeaveStats: (params) => api.get('/analytics/leave-stats', { params }),
  getBatchPerformance: (params) => api.get('/analytics/batch-performance', { params }),
  getTopicAnalysis: () => api.get('/analytics/topic-analysis'),
  getStudentHistory: (studentId) => api.get(`/analytics/student-history/${studentId}`)
};

// Faculty API
export const facultyAPI = {
  getReviewQueue: () => api.get('/faculty/review-queue'),
  reviewRequest: (leaveRequestId, reviewData) => api.post(`/faculty/review/${leaveRequestId}`, reviewData),
  getStudentDetails: (studentId) => api.get(`/faculty/student/${studentId}`),
  getMyBatch: () => api.get('/faculty/my-batch')
};

// Admin API
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  createUser: (userData) => api.post('/admin/users', userData),
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (settings) => api.put('/admin/settings', settings),
  getAuditLogs: (params) => api.get('/admin/audit-logs', { params }),
  getSubjects: () => api.get('/admin/subjects'),
  createSubject: (subjectData) => api.post('/admin/subjects', subjectData),
  updateSubject: (id, subjectData) => api.put(`/admin/subjects/${id}`, subjectData),
  getLectures: (params) => api.get('/admin/lectures', { params }),
  createLecture: (lectureData) => api.post('/admin/lectures', lectureData),
  updateLecture: (id, lectureData) => api.put(`/admin/lectures/${id}`, lectureData)
};

export default api;
