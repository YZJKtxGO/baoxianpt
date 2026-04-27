import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'

const routes = [
  { path: '/', name: 'Home', component: () => import('../views/Home.vue') },
  { path: '/login', name: 'Login', component: () => import('../views/Login.vue') },
  { path: '/register', name: 'Register', component: () => import('../views/Register.vue') },
  { path: '/products', name: 'Products', component: () => import('../views/Products.vue') },
  { path: '/product/:id', name: 'ProductDetail', component: () => import('../views/ProductDetail.vue') },
  { path: '/orders', name: 'OrderList', component: () => import('../views/OrderList.vue') },
  { path: '/order/:id', name: 'OrderDetail', component: () => import('../views/OrderDetail.vue') },
  { path: '/claims', name: 'ClaimList', component: () => import('../views/ClaimList.vue') },
  { path: '/claim/:id', name: 'ClaimDetail', component: () => import('../views/ClaimDetail.vue') },
  { path: '/claim/create', name: 'CreateClaim', component: () => import('../views/CreateClaim.vue') },
  { path: '/profile', name: 'Profile', component: () => import('../views/Profile.vue') },
  // 后台路由
  { path: '/admin', name: 'AdminDashboard', component: () => import('../views/admin/AdminDashboard.vue') },
  { path: '/admin/products', name: 'ProductManagement', component: () => import('../views/admin/ProductManagement.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/categories', name: 'CategoryManagement', component: () => import('../views/admin/CategoryManagement.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/users', name: 'UserManagement', component: () => import('../views/admin/UserManagement.vue'), meta: { requiresAdmin: true } },
  { path: '/admin/risk', name: 'RiskManagement', component: () => import('../views/admin/RiskManagement.vue'), meta: { requiresRisk: true } },
  // 核保员路由
  { path: '/admin/underwrite', name: 'UnderwriteReview', component: () => import('../views/admin/UnderwriteReview.vue'), meta: { requiresUnderwriter: true } },
  { path: '/admin/refund', name: 'RefundReview', component: () => import('../views/admin/RefundReview.vue'), meta: { requiresUnderwriter: true } },
  // 理赔员路由
  { path: '/admin/claim', name: 'ClaimReview', component: () => import('../views/admin/ClaimReview.vue'), meta: { requiresClaims: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  // 检查是否需要认证
  if (to.path !== '/login' && to.path !== '/register') {
    if (!token) {
      ElMessage.warning('请先登录')
      next('/login')
      return
    }
  }

  // 检查管理员权限
  if (to.meta.requiresAdmin && user.user_type !== 2) {
    ElMessage.warning('您没有权限访问此页面')
    next('/')
    return
  }

  // 检查核保员权限
  if (to.meta.requiresUnderwriter && user.user_type !== 3 && user.user_type !== 2) {
    ElMessage.warning('您没有权限访问此页面')
    next('/')
    return
  }

  // 检查理赔员权限
  if (to.meta.requiresClaims && user.user_type !== 4 && user.user_type !== 2) {
    ElMessage.warning('您没有权限访问此页面')
    next('/')
    return
  }

  // 检查风控页面权限（管理员、核保员、理赔员）
  if (to.meta.requiresRisk && user.user_type !== 2 && user.user_type !== 3 && user.user_type !== 4) {
    ElMessage.warning('您没有权限访问此页面')
    next('/')
    return
  }

  next()
})

export default router