import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000
});

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 从localStorage获取token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data;
  },
  error => {
    return Promise.reject(error);
  }
);

// 认证相关API
export const authApi = {
  // 注册
  register: (data) => api.post('/auth/register', data),
  // 登录
  login: (data) => api.post('/auth/login', data),
  // 获取个人信息
  getProfile: () => api.get('/auth/profile'),
  // 更新个人信息
  updateProfile: (data) => api.put('/auth/profile', data)
};

// 商品相关API
export const productApi = {
  // 获取商品列表
  getProducts: (params) => api.get('/products', { params }),
  // 获取商品详情
  getProductById: (id) => api.get(`/products/${id}`)
};

// 订单相关API
export const orderApi = {
  // 创建订单
  createOrder: (data) => api.post('/orders', data),
  // 获取订单列表
  getOrders: () => api.get('/orders'),
  // 获取订单详情
  getOrderById: (id) => api.get(`/orders/${id}`),
  // 支付订单
  payOrder: (id, data) => api.put(`/orders/${id}/pay`, data),
  // 申请退保
  applyRefund: (id) => api.post(`/orders/${id}/refund`)
};

// 理赔相关API
export const claimApi = {
  // 创建理赔申请
  createClaim: (data) => api.post('/claims', data),
  // 获取理赔列表
  getClaims: () => api.get('/claims'),
  // 获取理赔详情
  getClaimById: (id) => api.get(`/claims/${id}`)
};

// 风控相关API
export const riskApi = {
  // 获取风控规则
  getRiskRules: (params) => api.get('/risk/rules', { params })
};

export default api;