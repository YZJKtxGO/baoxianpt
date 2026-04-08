<template>
  <div class="order-list">
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <h1>互联网保险平台</h1>
        </div>
        <div class="header-right">
          <el-dropdown>
            <span class="user-info">
              {{ user?.username }}
              <el-icon class="el-icon--right"><arrow-down /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item><router-link to="/">首页</router-link></el-breadcrumb-item>
          <el-breadcrumb-item>订单管理</el-breadcrumb-item>
        </el-breadcrumb>
        <el-card class="order-card">
          <template #header>
            <div class="order-header">
              <h2>我的订单</h2>
            </div>
          </template>
          <el-table :data="orders" style="width: 100%">
            <el-table-column prop="order_no" label="订单号" width="200" />
            <el-table-column prop="product_id.name" label="商品名称" width="200" />
            <el-table-column prop="premium" label="保费" width="100" />
            <el-table-column prop="status" label="状态" width="120">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="created_at" label="创建时间" width="180" />
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button type="primary" size="small" @click="goToOrderDetail(scope.row._id)">
                  查看详情
                </el-button>
                <el-button v-if="scope.row.status === '待支付'" type="success" size="small" @click="handlePay(scope.row._id)">
                  支付
                </el-button>
                <el-button v-if="scope.row.status === '已生效'" type="warning" size="small" @click="handleRefund(scope.row._id)">
                  申请退保
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { orderApi } from '../api/api';
import { ArrowDown } from '@element-plus/icons-vue';

const router = useRouter();
const orders = ref([]);
const user = ref(JSON.parse(localStorage.getItem('user')));

// 获取订单列表
const getOrders = async () => {
  try {
    const res = await orderApi.getOrders();
    orders.value = res.orders;
  } catch (error) {
    ElMessage.error('获取订单列表失败');
  }
};

// 跳转到订单详情
const goToOrderDetail = (id) => {
  router.push(`/order/${id}`);
};

// 支付订单
const handlePay = async (id) => {
  try {
    const res = await orderApi.payOrder(id, { payment_method: '微信支付' });
    if (res.message === '支付成功') {
      ElMessage.success('支付成功');
      getOrders();
    }
  } catch (error) {
    ElMessage.error('支付失败');
  }
};

// 申请退保
const handleRefund = async (id) => {
  try {
    await ElMessageBox.confirm('确定要申请退保吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    const res = await orderApi.applyRefund(id);
    if (res.message === '退保申请成功') {
      ElMessage.success('退保申请成功');
      getOrders();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('退保申请失败');
    }
  }
};

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case '待支付':
      return 'warning';
    case '已支付':
    case '已生效':
      return 'success';
    case '已退保':
    case '已理赔':
      return 'info';
    default:
      return '';
  }
};

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  router.push('/login');
};

// 页面加载时获取订单列表
onMounted(() => {
  getOrders();
});
</script>

<style scoped>
.order-list {
  width: 100%;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #409EFF;
  color: white;
  padding: 0 20px;
  height: 60px;
}

.header-left h1 {
  margin: 0;
  font-size: 20px;
}

.user-info {
  color: white;
  cursor: pointer;
}

.order-card {
  margin-top: 20px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-header h2 {
  margin: 0;
  font-size: 18px;
}
</style>