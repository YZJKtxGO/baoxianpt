<template>
  <div class="claim-detail">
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
          <el-breadcrumb-item><router-link to="/claims">理赔管理</router-link></el-breadcrumb-item>
          <el-breadcrumb-item>理赔详情</el-breadcrumb-item>
        </el-breadcrumb>
        <el-card v-if="claim" class="claim-card">
          <template #header>
            <div class="claim-header">
              <h2>理赔详情</h2>
              <el-tag :type="getStatusType(claim.status)">
                {{ claim.status }}
              </el-tag>
            </div>
          </template>
          <div class="claim-info">
            <h3>理赔基本信息</h3>
            <el-descriptions :column="1">
              <el-descriptions-item label="理赔单号">{{ claim.claim_no }}</el-descriptions-item>
              <el-descriptions-item label="商品名称">{{ claim.order_id?.product_id?.name }}</el-descriptions-item>
              <el-descriptions-item label="订单号">{{ claim.order_id?.order_no }}</el-descriptions-item>
              <el-descriptions-item label="理赔金额">{{ claim.claim_amount }}元</el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ claim.created_at }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="accident-info">
            <h3>出险信息</h3>
            <el-descriptions :column="1">
              <el-descriptions-item label="出险时间">{{ claim.accident_info?.time }}</el-descriptions-item>
              <el-descriptions-item label="出险地点">{{ claim.accident_info?.location }}</el-descriptions-item>
              <el-descriptions-item label="出险原因">{{ claim.accident_info?.reason }}</el-descriptions-item>
              <el-descriptions-item label="出险经过">{{ claim.accident_info?.process }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="materials-info">
            <h3>理赔材料</h3>
            <el-list>
              <el-list-item v-for="(material, index) in claim.materials" :key="index">
                {{ material }}
              </el-list-item>
            </el-list>
          </div>
          <div class="claim-footer">
            <el-button @click="$router.push('/claims')">返回列表</el-button>
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { claimApi } from '../api/api';
import { ArrowDown } from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();
const claim = ref(null);
const user = ref(JSON.parse(localStorage.getItem('user')));

// 获取理赔详情
const getClaimDetail = async () => {
  try {
    const id = route.params.id;
    const res = await claimApi.getClaimById(id);
    claim.value = res.claim;
  } catch (error) {
    ElMessage.error('获取理赔详情失败');
  }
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

// 页面加载时获取理赔详情
onMounted(() => {
  getClaimDetail();
});
</script>

<style scoped>
.claim-detail {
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

.claim-info,
.accident-info,
.materials-info {
  margin: 20px 0;
}

.claim-info h3,
.accident-info h3,
.materials-info h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #303133;
}

.claim-footer {
  margin-top: 20px;
  text-align: right;
}
</style>