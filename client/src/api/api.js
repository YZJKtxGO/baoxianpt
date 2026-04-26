import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}, error => Promise.reject(error))

api.interceptors.response.use(response => response.data, error => Promise.reject(error))

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data)
}

export const productApi = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`)
}

export const categoryApi = {
  getCategories: (params) => api.get('/categories', { params }),
  getCategoryById: (id) => api.get(`/categories/${id}`),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`)
}

export const orderApi = {
  createOrder: (data) => api.post('/orders', data),
  getOrders: () => api.get('/orders'),
  getOrderById: (id) => api.get(`/orders/${id}`),
  payOrder: (id, data) => api.put(`/orders/${id}/pay`, data),
  applyRefund: (id) => api.post(`/orders/${id}/refund`)
}

export const claimApi = {
  createClaim: (data) => api.post('/claims', data),
  getClaims: () => api.get('/claims'),
  getClaimById: (id) => api.get(`/claims/${id}`)
}

export const riskApi = {
  getRiskRules: (params) => api.get('/risk/rules', { params }),
  createRiskRule: (data) => api.post('/risk/rules', data),
  updateRiskRule: (id, data) => api.put(`/risk/rules/${id}`, data),
  deleteRiskRule: (id) => api.delete(`/risk/rules/${id}`),
  getRiskAnalysis: () => api.get('/risk/analysis')
}

export const adminApi = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getUserList: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data)
}

export const userApi = {
  getUserList: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data)
}

export const underwriteApi = {
  getUnderwriteList: (params) => api.get('/underwrite/list', { params }),
  reviewUnderwrite: (id, data) => api.put(`/underwrite/${id}/review`, data)
}

export const claimReviewApi = {
  getClaimList: (params) => api.get('/claims/review/list', { params }),
  reviewClaim: (id, data) => api.put(`/claims/${id}/review`, data)
}

export const refundApi = {
  getRefundList: (params) => api.get('/refunds/list', { params }),
  reviewRefund: (id, data) => api.put(`/refunds/${id}/review`, data)
}

export default api