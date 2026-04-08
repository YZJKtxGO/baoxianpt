<template>
  <div class="product-detail">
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
          <el-breadcrumb-item>{{ product?.name }}</el-breadcrumb-item>
        </el-breadcrumb>
        <el-card v-if="product" class="product-card">
          <template #header>
            <div class="product-header">
              <h2>{{ product.name }}</h2>
              <span class="product-price">¥{{ product.price }}/年</span>
            </div>
          </template>
          <div class="product-info">
            <div class="info-item">
              <span class="label">分类：</span>
              <span>{{ product.category }}</span>
            </div>
            <div class="info-item">
              <span class="label">保障期限：</span>
              <span>{{ product.period }}</span>
            </div>
            <div class="info-item">
              <span class="label">适用人群：</span>
              <span>{{ product.people }}</span>
            </div>
            <div class="info-item">
              <span class="label">状态：</span>
              <el-tag :type="product.status === '上架' ? 'success' : 'danger'">
                {{ product.status }}
              </el-tag>
            </div>
          </div>
          <div class="product-content">
            <el-collapse>
              <el-collapse-item title="商品描述">
                <div v-html="product.description"></div>
              </el-collapse-item>
              <el-collapse-item title="产品条款">
                <div v-html="product.terms"></div>
              </el-collapse-item>
              <el-collapse-item title="保障范围">
                <div v-html="product.coverage"></div>
              </el-collapse-item>
              <el-collapse-item title="免责说明">
                <div v-html="product.exclusions"></div>
              </el-collapse-item>
              <el-collapse-item title="费率表">
                <div v-html="product.rate_table"></div>
              </el-collapse-item>
            </el-collapse>
          </div>
          <div class="product-footer">
            <el-button type="primary" size="large" @click="goToApply(product._id)">
              立即投保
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
import { ElMessage } from 'element-plus';
import { productApi } from '../api/api';
import { ArrowDown } from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();
const product = ref(null);
const user = ref(JSON.parse(localStorage.getItem('user')));

// 获取商品详情
const getProductDetail = async () => {
  try {
    const id = route.params.id;
    const res = await productApi.getProductById(id);
    product.value = res.product;
  } catch (error) {
    ElMessage.error('获取商品详情失败');
  }
};

// 跳转到投保页面
const goToApply = (id) => {
  router.push(`/apply/${id}`);
};

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  router.push('/login');
};

// 页面加载时获取商品详情
onMounted(() => {
  getProductDetail();
});
</script>

<style scoped>
.product-detail {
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

.product-card {
  margin-top: 20px;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-header h2 {
  margin: 0;
  font-size: 24px;
}

.product-price {
  font-size: 24px;
  font-weight: bold;
  color: #F56C6C;
}

.product-info {
  margin: 20px 0;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.info-item {
  margin-bottom: 10px;
}

.label {
  font-weight: bold;
  margin-right: 10px;
  width: 100px;
  display: inline-block;
}

.product-content {
  margin: 20px 0;
}

.product-footer {
  margin-top: 20px;
  text-align: center;
}
</style>