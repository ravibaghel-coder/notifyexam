import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Add auth token from localStorage
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 → redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── API Functions ─────────────────────────────────────────────────────────────

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const examsAPI = {
  getAll: (params?: Record<string, string | number>) =>
    api.get('/exams', { params }),
  getBySlug: (slug: string) => api.get(`/exams/${slug}`),
  getCategories: () => api.get('/exams/categories'),
  save: (examId: string) => api.post('/exams/save', { examId }),
  unsave: (examId: string) => api.delete(`/exams/save/${examId}`),
  getSaved: () => api.get('/exams/user/saved'),
};

export const resultsAPI = {
  getAll: (params?: Record<string, string | number>) =>
    api.get('/results', { params }),
};

export const admitCardsAPI = {
  getAll: (params?: Record<string, string | number>) =>
    api.get('/admit-cards', { params }),
};

export const eligibilityAPI = {
  check: (data: {
    age: number;
    qualification: string;
    category: string;
    gender: string;
    state?: string;
  }) => api.post('/eligibility-check', data),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getExams: (params?: Record<string, string | number>) =>
    api.get('/admin/exams', { params }),
  createExam: (data: Record<string, unknown>) => api.post('/admin/exams', data),
  updateExam: (id: string, data: Record<string, unknown>) =>
    api.put(`/admin/exams/${id}`, data),
  deleteExam: (id: string) => api.delete(`/admin/exams/${id}`),
  createResult: (data: Record<string, string>) => api.post('/admin/results', data),
  deleteResult: (id: string) => api.delete(`/admin/results/${id}`),
  createAdmitCard: (data: Record<string, string>) => api.post('/admin/admit-cards', data),
  deleteAdmitCard: (id: string) => api.delete(`/admin/admit-cards/${id}`),
  createCategory: (data: { name: string; icon?: string }) =>
    api.post('/admin/categories', data),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
  uploadPDF: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/upload/pdf', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
