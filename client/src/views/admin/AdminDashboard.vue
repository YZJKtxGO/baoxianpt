<template>
  <div class="admin-container">
    <el-container>
      <el-aside width="200px" class="sidebar">
        <div class="logo">保险管理后台</div>
        <el-menu
          :default-active="menuActive"
          class="sidebar-menu"
          @select="handleMenuSelect"
        >
          <!-- 管理员菜单 -->
          <template v-if="user.user_type === 2">
            <el-menu-item index="dashboard">
              <el-icon><DataAnalysis /></el-icon>
              <span>仪表盘</span>
            </el-menu-item>
            <el-menu-item index="categories">
              <el-icon><Grid /></el-icon>
              <span>分类管理</span>
            </el-menu-item>
            <el-menu-item index="products">
              <el-icon><Goods /></el-icon>
              <span>商品管理</span>
            </el-menu-item>
            <el-menu-item index="underwrite">
              <el-icon><DocumentChecked /></el-icon>
              <span>核保审核</span>
            </el-menu-item>
            <el-menu-item index="claims">
              <el-icon><Coin /></el-icon>
              <span>理赔审核</span>
            </el-menu-item>
            <el-menu-item index="refunds">
              <el-icon><Money /></el-icon>
              <span>退保审核</span>
            </el-menu-item>
            <el-menu-item index="risk">
              <el-icon><Warning /></el-icon>
              <span>风控管理</span>
            </el-menu-item>
            <el-menu-item index="users">
              <el-icon><User /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
          </template>
          
          <!-- 核保员菜单 -->
          <template v-else-if="user.user_type === 3">
            <el-menu-item index="underwrite">
              <el-icon><DocumentChecked /></el-icon>
              <span>核保审核</span>
            </el-menu-item>
            <el-menu-item index="refunds">
              <el-icon><Money /></el-icon>
              <span>退保审核</span>
            </el-menu-item>
            <el-menu-item index="risk">
              <el-icon><Warning /></el-icon>
              <span>风控管理</span>
            </el-menu-item>
          </template>
          
          <!-- 理赔员菜单 -->
          <template v-else-if="user.user_type === 4">
            <el-menu-item index="claims">
              <el-icon><Coin /></el-icon>
              <span>理赔审核</span>
            </el-menu-item>
            <el-menu-item index="risk">
              <el-icon><Warning /></el-icon>
              <span>风控管理</span>
            </el-menu-item>
          </template>
          
          <!-- 通用菜单 -->
          <el-divider />
          <el-menu-item index="logout">
            <el-icon><SwitchButton /></el-icon>
            <span>退出登录</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container>
        <el-header class="header">
          <div class="header-title">{{ pageTitle }}</div>
          <div class="header-right">
            <span class="user-name">{{ user.user_name }}</span>
            <el-tag :type="getUserTypeTag">{{ getUserTypeText }}</el-tag>
          </div>
        </el-header>

        <el-main class="main-content">
          <div v-if="menuActive === 'dashboard'">
            <el-row :gutter="20">
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-icon sales"><el-icon><Goods /></el-icon></div>
                  <div class="stat-info">
                    <div class="stat-value">{{ stats.totalProducts }}</div>
                    <div class="stat-label">商品总数</div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-icon orders"><el-icon><ShoppingCart /></el-icon></div>
                  <div class="stat-info">
                    <div class="stat-value">{{ stats.totalOrders }}</div>
                    <div class="stat-label">订单总数</div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-icon claims"><el-icon><Coin /></el-icon></div>
                  <div class="stat-info">
                    <div class="stat-value">{{ stats.pendingClaims }}</div>
                    <div class="stat-label">待处理理赔</div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="6">
                <el-card class="stat-card">
                  <div class="stat-icon users"><el-icon><User /></el-icon></div>
                  <div class="stat-info">
                    <div class="stat-value">{{ stats.totalUsers }}</div>
                    <div class="stat-label">用户总数</div>
                  </div>
                </el-card>
              </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 20px">
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>最新订单</span>
                  </template>
                  <el-table :data="recentOrders" stripe>
                    <el-table-column prop="order_id" label="订单号" width="180" />
                    <el-table-column prop="product_name" label="产品名称" />
                    <el-table-column prop="premium" label="保费" width="100">
                      <template #default="{ row }">
                        ¥{{ row.premium }}
                      </template>
                    </el-table-column>
                    <el-table-column prop="status" label="状态" width="100">
                      <template #default="{ row }">
                        <el-tag :type="getOrderStatusType(row.status)">
                          {{ getOrderStatusText(row.status) }}
                        </el-tag>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card>
                  <template #header>
                    <span>待处理事项</span>
                  </template>
                  <el-list>
                    <el-list-item>
                      <el-badge :value="stats.pendingUnderwrite" type="warning">
                        <span>待核保订单</span>
                      </el-badge>
                    </el-list-item>
                    <el-list-item>
                      <el-badge :value="stats.pendingClaims" type="danger">
                        <span>待理赔审核</span>
                      </el-badge>
                    </el-list-item>
                    <el-list-item>
                      <el-badge :value="stats.pendingRefunds" type="info">
                        <span>待退保审核</span>
                      </el-badge>
                    </el-list-item>
                  </el-list>
                </el-card>
              </el-col>
            </el-row>
          </div>

          <div v-if="menuActive === 'categories'">
            <CategoryManagement />
          </div>

          <div v-if="menuActive === 'products'">
            <ProductManagement />
          </div>

          <div v-if="menuActive === 'underwrite'">
            <UnderwriteReview />
          </div>

          <div v-if="menuActive === 'claims'">
            <ClaimReview />
          </div>

          <div v-if="menuActive === 'refunds'">
            <RefundReview />
          </div>

          <div v-if="menuActive === 'risk'">
            <RiskManagement />
          </div>

          <div v-if="menuActive === 'users'">
            <UserManagement />
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  DataAnalysis,
  Grid,
  Goods,
  DocumentChecked,
  Coin,
  Money,
  Warning,
  User,
  SwitchButton,
  ShoppingCart
} from '@element-plus/icons-vue';
import CategoryManagement from './CategoryManagement.vue';
import ProductManagement from './ProductManagement.vue';
import UnderwriteReview from './UnderwriteReview.vue';
import ClaimReview from './ClaimReview.vue';
import RefundReview from './RefundReview.vue';
import RiskManagement from './RiskManagement.vue';
import UserManagement from './UserManagement.vue';

const router = useRouter();
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));
const menuActive = ref('dashboard');
const stats = reactive({
  totalProducts: 0,
  totalOrders: 0,
  pendingClaims: 0,
  totalUsers: 0,
  pendingUnderwrite: 0,
  pendingRefunds: 0
});
const recentOrders = ref([]);

const pageTitle = computed(() => {
  const titles = {
    dashboard: '仪表盘',
    categories: '分类管理',
    products: '商品管理',
    underwrite: '核保审核',
    claims: '理赔审核',
    refunds: '退保审核',
    risk: '风控管理',
    users: '用户管理'
  };
  return titles[menuActive.value] || '管理后台';
});

const getUserTypeTag = computed(() => {
  const types = { 1: 'info', 2: 'danger', 3: 'warning', 4: 'success' };
  return types[user.user_type] || 'info';
});

const getUserTypeText = computed(() => {
  const texts = { 1: '普通用户', 2: '管理员', 3: '核保员', 4: '理赔员' };
  return texts[user.user_type] || '未知';
});

const getOrderStatusType = (status) => {
  const types = { 1: 'warning', 2: 'success', 3: 'primary', 4: 'info', 5: 'danger' };
  return types[status] || 'info';
};

const getOrderStatusText = (status) => {
  const texts = { 1: '待支付', 2: '已支付', 3: '已生效', 4: '已退保', 5: '已理赔' };
  return texts[status] || '未知';
};

const handleMenuSelect = (index) => {
  if (index === 'logout') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    ElMessage.success('退出登录成功');
    router.push('/login');
  } else {
    menuActive.value = index;
  }
};

onMounted(() => {
  // 根据用户类型设置默认菜单
  if (user.user_type === 3) {
    menuActive.value = 'underwrite';
  } else if (user.user_type === 4) {
    menuActive.value = 'claims';
  }
  
  // 初始化统计数据
  stats.totalProducts = 12;
  stats.totalOrders = 45;
  stats.pendingClaims = 3;
  stats.totalUsers = 128;
  stats.pendingUnderwrite = 5;
  stats.pendingRefunds = 2;
  recentOrders.value = [];
});
</script>

<style scoped>
.admin-container {
  height: 100vh;
}

.sidebar {
  background-color: #304156;
  color: #fff;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  color: #409EFF;
  background-color: #263445;
}

.sidebar-menu {
  background-color: #304156;
  border-right: none;
}

.sidebar-menu .el-menu-item {
  color: #bfcbd9;
}

.sidebar-menu .el-menu-item:hover,
.sidebar-menu .el-menu-item.is-active {
  background-color: #263445;
  color: #409EFF;
}

.header {
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.header-title {
  font-size: 18px;
  font-weight: bold;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-name {
  color: #409EFF;
}

.main-content {
  background-color: #f0f2f5;
  padding: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
  margin-right: 20px;
}

.stat-icon.sales { background: linear-gradient(135deg, #409EFF, #66b1ff); }
.stat-icon.orders { background: linear-gradient(135deg, #67C23A, #85ce61); }
.stat-icon.claims { background: linear-gradient(135deg, #E6A23C, #ebb563); }
.stat-icon.users { background: linear-gradient(135deg, #F56C6C, #f78989); }

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}
</style>