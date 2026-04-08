<template>
  <div class="home">
    <el-container>
      <el-header class="header">
        <div class="header-left">
          <h1>互联网保险平台</h1>
        </div>
        <div class="header-center">
          <el-menu :default-active="activeIndex" mode="horizontal" background-color="#409EFF" text-color="white" active-text-color="white">
            <el-menu-item index="1" @click="$router.push('/')">首页</el-menu-item>
            <el-menu-item index="2" @click="$router.push('/orders')">订单管理</el-menu-item>
            <el-menu-item index="3" @click="$router.push('/claims')">理赔管理</el-menu-item>
          </el-menu>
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
        <div class="filter-section">
          <el-form :inline="true" :model="filterForm" class="filter-form">
            <el-form-item label="分类">
              <el-select v-model="filterForm.category" placeholder="请选择分类">
                <el-option label="健康险" value="健康险" />
                <el-option label="意外险" value="意外险" />
                <el-option label="寿险" value="寿险" />
                <el-option label="财产险" value="财产险" />
              </el-select>
            </el-form-item>
            <el-form-item label="保障期限">
              <el-select v-model="filterForm.period" placeholder="请选择保障期限">
                <el-option label="1年" value="1年" />
                <el-option label="3年" value="3年" />
                <el-option label="5年" value="5年" />
                <el-option label="终身" value="终身" />
              </el-select>
            </el-form-item>
            <el-form-item label="适用人群">
              <el-select v-model="filterForm.people" placeholder="请选择适用人群">
                <el-option label="成人" value="成人" />
                <el-option label="儿童" value="儿童" />
                <el-option label="老人" value="老人" />
                <el-option label="全家" value="全家" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="getProducts">查询</el-button>
            </el-form-item>
          </el-form>
        </div>
        <div class="product-list">
          <el-card v-for="product in products" :key="product._id" class="product-card" @click="goToProductDetail(product._id)">
            <template #header>
              <div class="product-header">
                <h3>{{ product.name }}</h3>
                <span class="product-price">¥{{ product.price }}/年</span>
              </div>
            </template>
            <div class="product-info">
              <p><span class="label">分类：</span>{{ product.category }}</p>
              <p><span class="label">保障期限：</span>{{ product.period }}</p>
              <p><span class="label">适用人群：</span>{{ product.people }}</p>
              <p class="product-description">{{ product.description }}</p>
            </div>
            <div class="product-footer">
              <el-button type="primary" size="small">查看详情</el-button>
            </div>
          </el-card>
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { productApi } from '../api/api';
import { ArrowDown } from '@element-plus/icons-vue';

const router = useRouter();
const products = ref([]);
const user = ref(JSON.parse(localStorage.getItem('user')));
const activeIndex = ref('1');

const filterForm = reactive({
  category: '',
  period: '',
  people: ''
});

// 获取商品列表
const getProducts = async () => {
  try {
    const res = await productApi.getProducts(filterForm);
    products.value = res.products;
  } catch (error) {
    ElMessage.error('获取商品列表失败');
  }
};

// 跳转到商品详情
const goToProductDetail = (id) => {
  router.push(`/product/${id}`);
};

// 退出登录
const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  router.push('/login');
};

// 页面加载时获取商品列表
onMounted(() => {
  getProducts();
});
</script>

<style scoped>
.home {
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

.header-center {
  flex: 1;
  margin: 0 20px;
}

.user-info {
  color: white;
  cursor: pointer;
}

.filter-section {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.filter-form {
  display: flex;
  align-items: center;
}

.product-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.product-card {
  cursor: pointer;
  transition: all 0.3s ease;
}

.product-card:hover {
  box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.15);
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #F56C6C;
}

.product-info {
  margin: 10px 0;
}

.label {
  font-weight: bold;
  margin-right: 10px;
}

.product-description {
  margin-top: 10px;
  color: #606266;
  line-height: 1.5;
}

.product-footer {
  margin-top: 10px;
  text-align: right;
}
</style>