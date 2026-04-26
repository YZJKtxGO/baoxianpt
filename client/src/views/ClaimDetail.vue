<template>
  <div class="claim-detail-container">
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
        <el-card v-if="claim.claim_id" class="claim-card">
          <template #header>
            <div class="card-header">
              <span>理赔详情</span>
              <el-tag :type="getStatusType(claim.claim_status)">
                {{ getStatusText(claim.claim_status) }}
              </el-tag>
            </div>
          </template>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="理赔号">{{ claim.claim_id }}</el-descriptions-item>
            <el-descriptions-item label="订单号">{{ claim.order_id }}</el-descriptions-item>
            <el-descriptions-item label="出险时间">{{ formatDate(claim.accident_time) }}</el-descriptions-item>
            <el-descriptions-item label="出险原因">{{ claim.accident_reason }}</el-descriptions-item>
            <el-descriptions-item label="申请金额">¥{{ claim.claim_amount }}</el-descriptions-item>
            <el-descriptions-item label="赔付金额">
              {{ claim.pay_amount ? '¥' + claim.pay_amount : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="理赔材料">
              <a v-if="claim.claim_material_url" :href="claim.claim_material_url" target="_blank">查看材料</a>
              <span v-else>-</span>
            </el-descriptions-item>
            <el-descriptions-item label="拒赔原因">
              {{ claim.reject_reason || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="申请时间">{{ formatDate(claim.apply_time) }}</el-descriptions-item>
            <el-descriptions-item label="结案时间">
              {{ claim.close_time ? formatDate(claim.close_time) : '-' }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
        <el-empty v-else description="理赔不存在" />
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
import { ElMessage } from 'element-plus';
import { User, Setting } from '@element-plus/icons-vue';
import { claimApi } from '../api/api';

const router = useRouter();
const route = useRoute();
const token = localStorage.getItem('token');
const user = reactive(JSON.parse(localStorage.getItem('user') || '{}'));

const activeIndex = ref('1');
const loading = ref(false);
const claim = ref({});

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

const fetchClaim = async () => {
  loading.value = true;
  try {
    const res = await claimApi.getClaimById(route.params.id);
    claim.value = res.claim || {};
  } catch (error) {
    console.error('获取理赔详情失败', error);
    ElMessage.error('获取理赔详情失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchClaim();
});
</script>

<style scoped>
.claim-detail-container {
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