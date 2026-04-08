<template>
  <div class="claim-list">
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
          <el-breadcrumb-item>理赔管理</el-breadcrumb-item>
        </el-breadcrumb>
        <el-card class="claim-card">
          <template #header>
            <div class="claim-header">
              <h2>我的理赔</h2>
              <el-button type="primary" @click="goToCreateClaim">
                <el-icon><plus /></el-icon>
                申请理赔
              </el-button>
            </div>
          </template>
          <el-table :data="claims" style="width: 100%">
            <el-table-column prop="claim_no" label="理赔单号" width="200" />
            <el-table-column prop="order_id.product_id.name" label="商品名称" width="200" />
            <el-table-column prop="claim_amount" label="理赔金额" width="100" />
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
                <el-button type="primary" size="small" @click="goToClaimDetail(scope.row._id)">
                  查看详情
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
import { ElMessage } from 'element-plus';
import { claimApi } from '../api/api';
import { ArrowDown, Plus } from '@element-plus/icons-vue';

const router = useRouter();
const claims = ref([]);
const user = ref(JSON.parse(localStorage.getItem('user')));

// 获取理赔列表
const getClaims = async () => {
  try {
    const res = await claimApi.getClaims();
    claims.value = res.claims;
  } catch (error) {
    ElMessage.error('获取理赔列表失败');
  }
};

// 跳转到理赔详情
const goToClaimDetail = (id) => {
  router.push(`/claim/${id}`);
};

// 跳转到创建理赔页面
const goToCreateClaim = () => {
  router.push('/claim/create');
};

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case '待审核':
    case '审核中':
      return 'warning';
    case '已通过':
      return 'success';
    case '已拒绝':
      return 'danger';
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

// 页面加载时获取理赔列表
onMounted(() => {
  getClaims();
});
</script>

<style scoped>
.claim-list {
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

.claim-card {
  margin-top: 20px;
}

.claim-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.claim-header h2 {
  margin: 0;
  font-size: 18px;
}
</style>