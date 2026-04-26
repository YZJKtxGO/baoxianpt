<template>
  <div class="order-detail-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="logo" @click="$router.push('/')">保险商城</div>
          <el-menu mode="horizontal" :default-active="activeIndex" class="header-menu">
            <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
            <el-menu-item index="2" @click="$router.push('/products')">保险产品</el-menu-item>
          </el-menu>
          <div class="header-right">
            <template v-if="!token">
              <el-button type="primary" size="small" @click="$router.push('/login')">登录</el-button>
              <el-button size="small" @click="$router.push('/register')">注册</el-button>
            </template>
            <template v-else>
              <el-button v-if="user.user_type === 2" type="warning" size="small" @click="$router.push('/admin')">
                <el-icon><Setting /></el-icon> 管理后台
              </el-button>
              <el-dropdown @command="handleUserCommand">
                <span class="user-info">
                  <el-icon><User /></el-icon>
                  {{ user.user_name }}
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                    <el-dropdown-item command="orders">我的订单</el-dropdown-item>
                    <el-dropdown-item command="claims">我的理赔</el-dropdown-item>
                    <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </div>
        </div>
      </el-header>

      <el-main class="main-content" v-loading="loading">
        <el-card v-if="order.order_id" class="order-card">
          <template #header>
            <div class="card-header">
              <span>订单详情</span>
              <el-tag :type="getStatusType(order.order_status)">
                {{ getStatusText(order.order_status) }}
              </el-tag>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ order.order_id }}</el-descriptions-item>
            <el-descriptions-item label="产品名称">
              {{ order.InsuranceProduct?.product_name || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="被保险人姓名">{{ order.insured_name }}</el-descriptions-item>
            <el-descriptions-item label="被保险人身份证">{{ order.insured_id_card }}</el-descriptions-item>
            <el-descriptions-item label="保额">¥{{ order.insured_amount }}</el-descriptions-item>
            <el-descriptions-item label="保费">¥{{ order.premium }}</el-descriptions-item>
            <el-descriptions-item label="生效时间">{{ formatDate(order.effective_time) }}</el-descriptions-item>
            <el-descriptions-item label="到期时间">{{ formatDate(order.expire_time) }}</el-descriptions-item>
            <el-descriptions-item label="支付方式">
              {{ getPayTypeText(order.pay_type) }}
            </el-descriptions-item>
            <el-descriptions-item label="支付时间">
              {{ order.pay_time ? formatDate(order.pay_time) : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(order.create_time) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDate(order.update_time) }}</el-descriptions-item>
          </el-descriptions>

          <div class="action-buttons" v-if="order.order_status === 1 || order.order_status === 3">
            <el-button
              v-if="order.order_status === 1"
              type="primary"
              size="large"
              @click="handlePay"
            >
              去支付
            </el-button>
            <el-button
              v-if="order.order_status === 3"
              type="warning"
              size="large"
              @click="handleRefund"
            >
              申请退保
            </el-button>
            <el-button
              v-if="order.order_status === 3"
              type="success"
              size="large"
              @click="handleClaim"
            >
              申请理赔
            </el-button>
          </div>
        </el-card>
        <el-empty v-else description="订单不存在" />
      </el-main>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { orderApi } from '../api/api';

const router = useRouter();
const route = useRoute();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const loading = ref(false);
const order = ref({});

const handleUserCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/profile');
      break;
    case 'orders':
      router.push('/orders');
      break;
    case 'claims':
      router.push('/claims');
      break;
    case 'logout':
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      ElMessage.success('退出登录成功');
      router.push('/login');
      break;
  }
};

const getStatusType = (status) => {
  const types = {
    1: 'warning',
    2: 'info',
    3: 'success',
    4: 'danger',
    5: 'primary'
  };
  return types[status] || 'info';
};

const getStatusText = (status) => {
  const texts = {
    1: '待支付',
    2: '已支付',
    3: '已生效',
    4: '已退保',
    5: '已理赔'
  };
  return texts[status] || '未知';
};

const getPayTypeText = (type) => {
  const texts = {
    1: '微信',
    2: '支付宝',
    3: '银行卡'
  };
  return texts[type] || '未知';
};

const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

const handlePay = async () => {
  try {
    await ElMessageBox.confirm('确定要支付该订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    const res = await orderApi.payOrder(route.params.id, { pay_type: 1 });
    if (res.message === '支付成功') {
      ElMessage.success('支付成功');
      fetchOrder();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '支付失败');
    }
  }
};

const handleRefund = async () => {
  try {
    await ElMessageBox.confirm('确定要申请退保吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    const res = await orderApi.applyRefund(route.params.id);
    if (res.message === '退保申请成功') {
      ElMessage.success('退保申请成功');
      fetchOrder();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '退保申请失败');
    }
  }
};

const handleClaim = () => {
  router.push({ path: '/claim/create', query: { order_id: route.params.id } });
};

const fetchOrder = async () => {
  loading.value = true;
  try {
    const res = await orderApi.getOrderById(route.params.id);
    order.value = res.order || {};
  } catch (error) {
    console.error('获取订单详情失败', error);
    ElMessage.error('获取订单详情失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchOrder();
});
</script>

<style scoped>
.order-detail-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  height: 100%;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  cursor: pointer;
  margin-right: 50px;
}

.header-menu {
  flex: 1;
  border-bottom: none;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  color: #409EFF;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  margin-top: 30px;
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.footer {
  background-color: #303133;
  color: #fff;
  text-align: center;
  padding: 20px;
  margin-top: 50px;
}

.footer p {
  margin: 0;
}
</style>