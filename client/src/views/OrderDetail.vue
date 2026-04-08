<template>
  <div class="order-detail">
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
          <el-breadcrumb-item><router-link to="/orders">订单管理</router-link></el-breadcrumb-item>
          <el-breadcrumb-item>订单详情</el-breadcrumb-item>
        </el-breadcrumb>
        <el-card v-if="order" class="order-card">
          <template #header>
            <div class="order-header">
              <h2>订单详情</h2>
              <el-tag :type="getStatusType(order.status)">
                {{ order.status }}
              </el-tag>
            </div>
          </template>
          <div class="order-info">
            <h3>订单基本信息</h3>
            <el-descriptions :column="1">
              <el-descriptions-item label="订单号">{{ order.order_no }}</el-descriptions-item>
              <el-descriptions-item label="商品名称">{{ order.product_id?.name }}</el-descriptions-item>
              <el-descriptions-item label="保费">{{ order.premium }}元</el-descriptions-item>
              <el-descriptions-item label="支付方式">{{ order.payment_method || '未支付' }}</el-descriptions-item>
              <el-descriptions-item label="支付时间">{{ order.payment_time || '未支付' }}</el-descriptions-item>
              <el-descriptions-item label="生效日期">{{ order.effective_date || '未生效' }}</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ order.created_at }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="insured-info">
            <h3>投保人信息</h3>
            <el-descriptions :column="1">
              <el-descriptions-item label="姓名">{{ order.insured_info?.name }}</el-descriptions-item>
              <el-descriptions-item label="性别">{{ order.insured_info?.gender }}</el-descriptions-item>
              <el-descriptions-item label="年龄">{{ order.insured_info?.age }}</el-descriptions-item>
              <el-descriptions-item label="身份证号">{{ order.insured_info?.id_card }}</el-descriptions-item>
              <el-descriptions-item label="手机号">{{ order.insured_info?.phone }}</el-descriptions-item>
              <el-descriptions-item label="邮箱">{{ order.insured_info?.email }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="order-footer">
            <el-button @click="$router.push('/orders')">返回列表</el-button>
            <el-button v-if="order.status === '待支付'" type="success" @click="handlePay">
              支付
            </el-button>
            <el-button v-if="order.status === '已生效'" type="warning" @click="handleRefund">
              申请退保
            </el-button>
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { orderApi } from '../api/api';
import { ArrowDown } from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();
const order = ref(null);
const user = ref(JSON.parse(localStorage.getItem('user')));

// 获取订单详情
const getOrderDetail = async () => {
  try {
    const id = route.params.id;
    const res = await orderApi.getOrderById(id);
    order.value = res.order;
  } catch (error) {
    ElMessage.error('获取订单详情失败');
  }
};

// 支付订单
const handlePay = async () => {
  try {
    const res = await orderApi.payOrder(order.value._id, { payment_method: '微信支付' });
    if (res.message === '支付成功') {
      ElMessage.success('支付成功');
      getOrderDetail();
    }
  } catch (error) {
    ElMessage.error('支付失败');
  }
};

// 申请退保
const handleRefund = async () => {
  try {
    await ElMessageBox.confirm('确定要申请退保吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    const res = await orderApi.applyRefund(order.value._id);
    if (res.message === '退保申请成功') {
      ElMessage.success('退保申请成功');
      getOrderDetail();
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

// 页面加载时获取订单详情
onMounted(() => {
  getOrderDetail();
});
</script>

<style scoped>
.order-detail {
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

.order-info,
.insured-info {
  margin: 20px 0;
}

.order-info h3,
.insured-info h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #303133;
}

.order-footer {
  margin-top: 20px;
  text-align: right;
}
</style>