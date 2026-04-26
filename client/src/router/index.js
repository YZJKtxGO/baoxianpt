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
  { path: '/admin', name: 'AdminDashboard', component: () => import('../views/admin/AdminDashboard.vue'), meta: { requiresAdmin: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  if (to.meta.requiresAdmin && user.user_type !== 2) {
    ElMessage.warning('您没有权限访问此页面')
    next('/')
    return
  }

  if (to.path !== '/login' && to.path !== '/register') {
    if (!token) {
      next('/login')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router