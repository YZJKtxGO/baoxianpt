<template>
  <div class="claims-container">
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
        <el-card class="claims-card">
          <template #header>
            <div class="card-header">
              <span>我的理赔</span>
            </div>
          </template>

          <el-tabs v-model="activeTab" @tab-change="handleTabChange">
            <el-tab-pane label="全部" name="all"></el-tab-pane>
            <el-tab-pane label="待审核" name="1"></el-tab-pane>
            <el-tab-pane label="审核中" name="2"></el-tab-pane>
            <el-tab-pane label="已通过" name="3"></el-tab-pane>
            <el-tab-pane label="已拒绝" name="4"></el-tab-pane>
          </el-tabs>

          <el-table :data="claims" v-loading="loading" stripe>
            <el-table-column prop="claim_id" label="理赔号" width="180" />
            <el-table-column prop="order_id" label="订单号" width="180" />
            <el-table-column prop="accident_reason" label="出险原因" min-width="150" show-overflow-tooltip />
            <el-table-column prop="claim_amount" label="申请金额" width="120">
              <template #default="{ row }">
                ¥{{ row.claim_amount }}
              </template>
            </el-table-column>
            <el-table-column prop="pay_amount" label="赔付金额" width="120">
              <template #default="{ row }">
                {{ row.pay_amount ? '¥' + row.pay_amount : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="claim_status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.claim_status)">
                  {{ getStatusText(row.claim_status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="apply_time" label="申请时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.apply_time) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link @click="goToDetail(row.claim_id)">查看详情</el-button>
              </template>
            </el-table-column>
          </el-table>

          <el-empty v-if="!loading && claims.length === 0" description="暂无理赔记录" />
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
import { ElMessage } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { claimApi } from '../api/api';

const router = useRouter();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const activeTab = ref('all');
const loading = ref(false);
const claims = ref([]);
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
    4: 'danger'
  };
  return types[status] || 'info';
};

const getStatusText = (status) => {
  const texts = {
    1: '待审核',
    2: '审核中',
    3: '已通过',
    4: '已拒绝'
  };
  return texts[status] || '未知';
};

const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

const handleTabChange = () => {
  currentPage.value = 1;
  fetchClaims();
};

const goToDetail = (id) => {
  router.push(`/claim/${id}`);
};

const handleSizeChange = () => {
  currentPage.value = 1;
  fetchClaims();
};

const handleCurrentChange = () => {
  fetchClaims();
};

const fetchClaims = async () => {
  loading.value = true;
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value
    };
    if (activeTab.value !== 'all') {
      params.claim_status = activeTab.value;
    }
    const res = await claimApi.getClaims(params);
    claims.value = res.claims || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error('获取理赔列表失败', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchClaims();
});
</script>

<style scoped>
.claims-container {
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