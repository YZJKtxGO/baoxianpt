<template>
  <div class="orders-container">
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

      <el-main class="main-content">
        <el-card class="orders-card">
          <template #header>
            <div class="card-header">
              <span>我的订单</span>
            </div>
          </template>

          <el-tabs v-model="activeTab" @tab-change="handleTabChange">
            <el-tab-pane label="全部订单" name="all"></el-tab-pane>
            <el-tab-pane label="待支付" name="1"></el-tab-pane>
            <el-tab-pane label="已支付" name="2"></el-tab-pane>
            <el-tab-pane label="已生效" name="3"></el-tab-pane>
            <el-tab-pane label="已退保" name="4"></el-tab-pane>
            <el-tab-pane label="已理赔" name="5"></el-tab-pane>
          </el-tabs>

          <el-table :data="orders" v-loading="loading" stripe>
            <el-table-column prop="order_id" label="订单号" width="180" />
            <el-table-column prop="product_name" label="产品名称" min-width="150">
              <template #default="{ row }">
                {{ row.InsuranceProduct?.product_name || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="insured_name" label="被保险人" width="100" />
            <el-table-column prop="insured_amount" label="保额" width="120">
              <template #default="{ row }">
                ¥{{ row.insured_amount }}
              </template>
            </el-table-column>
            <el-table-column prop="premium" label="保费" width="100">
              <template #default="{ row }">
                ¥{{ row.premium }}
              </template>
            </el-table-column>
            <el-table-column prop="order_status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.order_status)">
                  {{ getStatusText(row.order_status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="create_time" label="创建时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.create_time) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link @click="goToDetail(row.order_id)">查看详情</el-button>
                <el-button
                  v-if="row.order_status === 1"
                  type="success"
                  link
                  @click="handlePay(row.order_id)"
                >
                  去支付
                </el-button>
                <el-button
                  v-if="row.order_status === 3"
                  type="warning"
                  link
                  @click="handleRefund(row.order_id)"
                >
                  申请退保
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="!loading && orders.length === 0" description="暂无订单" />
          <div class="pagination" v-if="total > 0">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :total="total"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-main>

      <el-footer class="footer">
        <p>&copy; 2024 互联网保险平台 - 保障您的美好生活</p>
      </el-footer>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { orderApi } from '../api/api';

const router = useRouter();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const activeTab = ref('all');
const loading = ref(false);
const orders = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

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

const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

const handleTabChange = () => {
  currentPage.value = 1;
  fetchOrders();
};

const goToDetail = (id) => {
  router.push(`/order/${id}`);
};

const handlePay = async (id) => {
  try {
    await ElMessageBox.confirm('确定要支付该订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    const res = await orderApi.payOrder(id, { pay_type: 1 });
    if (res.message === '支付成功') {
      ElMessage.success('支付成功');
      fetchOrders();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '支付失败');
    }
  }
};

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
      fetchOrders();
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.response?.data?.message || '退保申请失败');
    }
  }
};

const handleSizeChange = () => {
  currentPage.value = 1;
  fetchOrders();
};

const handleCurrentChange = () => {
  fetchOrders();
};

const fetchOrders = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value
    };
    if (activeTab.value !== 'all') {
      params.order_status = activeTab.value;
    }
    const res = await orderApi.getOrders(params);
    orders.value = res.orders || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取订单列表失败', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchOrders();
});
</script>

<style scoped>
.orders-container {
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

.pagination {
  margin-top: 20px;
  text-align: center;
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